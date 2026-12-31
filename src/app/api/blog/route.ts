import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, writeAuditLog } from "@/lib/auth/permissions";
import { blogPostSchema } from "@/lib/validations/schemas";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { slugify } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");
  const q = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const status = searchParams.get("status")?.trim().toUpperCase() || "";
  const session = await auth();
  const showDrafts = scope === "admin" && isAdminRole(session?.user?.role);

  const posts = await prisma.blogPost.findMany({
    where: {
      deletedAt: null,
      ...(showDrafts
        ? status === "PUBLISHED"
          ? { isPublished: true }
          : status === "DRAFT"
            ? { isPublished: false }
            : {}
        : { isPublished: true }),
      ...(category ? { category } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { excerpt: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });

  return NextResponse.json({ posts });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Only admins can create blog posts.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = blogPostSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "Invalid blog post", 400);
  }

  const baseSlug = slugify(parsed.data.slug || parsed.data.title) || `post-${Date.now()}`;
  const existing = await prisma.blogPost.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created = await prisma.blogPost.create({
    data: {
      title: sanitizePlainText(parsed.data.title),
      slug,
      excerpt: sanitizePlainText(parsed.data.excerpt),
      content: parsed.data.content.trim(),
      coverImage: parsed.data.coverImage || "/images/solution-hybrid.jpg",
      category: sanitizePlainText(parsed.data.category),
      seoTitle: parsed.data.seoTitle ? sanitizePlainText(parsed.data.seoTitle) : null,
      metaDescription: parsed.data.metaDescription
        ? sanitizePlainText(parsed.data.metaDescription)
        : null,
      isPublished: parsed.data.isPublished,
      publishedAt: parsed.data.isPublished ? new Date() : null,
      authorId: session.user.id,
    },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "BLOG_POST_CREATED",
    entityType: "BlogPost",
    entityId: created.id,
    details: { title: created.title, slug: created.slug, isPublished: created.isPublished },
  });

  return NextResponse.json({ post: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Only admins can update blog posts.", 403);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return jsonError("Blog post id required", 400);

  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    return jsonError("Blog post not found", 404);
  }

  const data: Record<string, unknown> = {};
  if (typeof body.title === "string" && body.title.trim().length >= 5) {
    data.title = sanitizePlainText(body.title);
  }
  if (typeof body.slug === "string" && body.slug.trim().length >= 3) {
    const normalized = slugify(body.slug);
    if (normalized && normalized !== existing.slug) {
      const collide = await prisma.blogPost.findUnique({ where: { slug: normalized } });
      data.slug = collide ? `${normalized}-${Date.now().toString().slice(-4)}` : normalized;
    }
  }
  if (typeof body.excerpt === "string" && body.excerpt.trim().length >= 10) {
    data.excerpt = sanitizePlainText(body.excerpt);
  }
  if (typeof body.content === "string" && body.content.trim().length >= 20) {
    data.content = body.content.trim();
  }
  if (typeof body.category === "string" && body.category.trim().length >= 2) {
    data.category = sanitizePlainText(body.category);
  }
  if (typeof body.coverImage === "string") {
    data.coverImage = body.coverImage.trim() || "/images/solution-hybrid.jpg";
  }
  if (typeof body.seoTitle === "string") {
    data.seoTitle = sanitizePlainText(body.seoTitle) || null;
  }
  if (typeof body.metaDescription === "string") {
    data.metaDescription = sanitizePlainText(body.metaDescription) || null;
  }
  if (typeof body.isPublished === "boolean") {
    data.isPublished = body.isPublished;
    if (body.isPublished && !existing.publishedAt) {
      data.publishedAt = new Date();
    }
  }

  const updated = await prisma.blogPost.update({ where: { id }, data });

  await writeAuditLog({
    userId: session.user.id,
    action: "BLOG_POST_UPDATED",
    entityType: "BlogPost",
    entityId: updated.id,
    details: { title: updated.title, isPublished: updated.isPublished },
  });

  return NextResponse.json({ post: updated });
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return jsonError("Post id required", 400);

  await prisma.blogPost.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "BLOG_POST_DELETED",
    entityType: "BlogPost",
    entityId: id,
  });

  return NextResponse.json({ deleted: true });
}
