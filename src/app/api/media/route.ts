import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { canManageEvents, isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_BYTES,
  deleteFromS3,
  getS3Status,
  uploadBufferToS3,
} from "@/lib/storage/s3";
import { jsonError } from "@/lib/security/rate-limit";

export async function GET() {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const assets = await prisma.mediaAsset.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { uploadedBy: { select: { name: true } } },
  });

  return NextResponse.json({ assets, storage: getS3Status() });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !canManageEvents(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const category = String(formData.get("category") || "general");

  if (!(file instanceof File)) {
    return jsonError("Select a file to upload.", 400);
  }

  if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
    return jsonError("Unsupported file type. Allowed: JPEG, PNG, WebP, SVG, PDF.", 400);
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return jsonError("File exceeds maximum allowed size of 10 MB.", 400);
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const storageKey = `tillu/${category}/${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const uploadRes = await uploadBufferToS3({
    key: storageKey,
    body: buffer,
    contentType: file.type,
  });

  if (!uploadRes.configured || !uploadRes.url) {
    return NextResponse.json(
      {
        error: uploadRes.reason || "S3-compatible storage is not configured.",
        storage: getS3Status(),
      },
      { status: 503 }
    );
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: safeName,
      originalName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      storageKey,
      url: uploadRes.url,
      provider: "s3",
      category,
      uploadedById: session.user.id,
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "MEDIA_UPLOADED",
    entityType: "MediaAsset",
    entityId: asset.id,
  });

  return NextResponse.json({ asset }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return jsonError("Asset id required", 400);

  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return jsonError("Asset not found", 404);

  await deleteFromS3(asset.storageKey).catch(() => false);
  await prisma.mediaAsset.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  return NextResponse.json({ deleted: true });
}
