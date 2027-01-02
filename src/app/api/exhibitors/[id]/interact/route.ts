import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { checkRateLimit, getClientIp, jsonError, sanitizePlainText } from "@/lib/security/rate-limit";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id } = await params;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`exhibitor:interact:${ip}:${id}`, 45, 60_000);
  if (!rl.allowed) {
    return jsonError("Too many requests. Please slow down.", 429);
  }

  const exhibitor = await prisma.exhibitor.findFirst({ where: { id, deletedAt: null } });
  if (!exhibitor) {
    return jsonError("Exhibitor not found", 404);
  }

  let body: {
    action?: "VISIT" | "BROCHURE_DOWNLOAD" | "LEAD_CAPTURE";
    brochureId?: string;
    leadNotes?: string;
  };
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const action = body.action || "VISIT";

  const visit = await prisma.$transaction(async (tx) => {
    if (action === "BROCHURE_DOWNLOAD" && body.brochureId) {
      await tx.exhibitorBrochure.update({
        where: { id: body.brochureId },
        data: { downloadCount: { increment: 1 } },
      });
    }
    return tx.boothVisit.create({
      data: {
        exhibitorId: id,
        userId: session?.user?.id ?? null,
        action,
        leadNotes: body.leadNotes ? sanitizePlainText(body.leadNotes) : null,
      },
    });
  });

  return NextResponse.json({ visit }, { status: 201 });
}
