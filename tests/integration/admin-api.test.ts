// @vitest-environment node
import { afterAll, describe, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";

const testDbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient(
  testDbUrl ? { datasources: { db: { url: testDbUrl } } } : undefined
);
const runId = Date.now().toString();
const cleanupSlugs: string[] = [];
const cleanupContactIds: string[] = [];
const cleanupSubEmails: string[] = [];
const cleanupSessionHashes: string[] = [];

describe("Enterprise Admin PostgreSQL Integration Tests", () => {
  afterAll(async () => {
    if (cleanupSlugs.length > 0) {
      await prisma.blogPost.deleteMany({ where: { slug: { in: cleanupSlugs } } });
    }
    if (cleanupContactIds.length > 0) {
      await prisma.contactMessage.deleteMany({ where: { id: { in: cleanupContactIds } } });
    }
    if (cleanupSubEmails.length > 0) {
      await prisma.newsletterSubscriber.deleteMany({ where: { email: { in: cleanupSubEmails } } });
    }
    if (cleanupSessionHashes.length > 0) {
      await prisma.pageView.deleteMany({ where: { sessionHash: { in: cleanupSessionHashes } } });
    }
    await prisma.$disconnect();
  });

  it("verifies live PostgreSQL query connectivity", async () => {
    const res = await prisma.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
    expect(res[0]?.ok).toBe(1);
  });

  it("executes full BlogPost CRUD lifecycle with SEO metadata", async () => {
    const slug = `integration-blog-${runId}`;
    cleanupSlugs.push(slug);

    const created = await prisma.blogPost.create({
      data: {
        title: "Integration Blog Title",
        slug,
        excerpt: "Concise excerpt validating real Postgres persistence.",
        content: "Full body content for automated integration test verification.",
        seoTitle: "SEO Integration Title",
        metaDescription: "SEO meta description stored in PostgreSQL.",
        isPublished: false,
      },
    });
    expect(created.isPublished).toBe(false);
    expect(created.seoTitle).toBe("SEO Integration Title");

    const updated = await prisma.blogPost.update({
      where: { id: created.id },
      data: { isPublished: true, publishedAt: new Date(), title: "Integration Blog Published" },
    });
    expect(updated.isPublished).toBe(true);
    expect(updated.title).toBe("Integration Blog Published");

    const fetched = await prisma.blogPost.findUnique({ where: { slug } });
    expect(fetched?.title).toBe("Integration Blog Published");
  });

  it("persists ContactMessage internal notes and status transitions", async () => {
    const created = await prisma.contactMessage.create({
      data: {
        name: "Enterprise Lead",
        email: `lead-${runId}@example.com`,
        subject: "Annual Summit",
        message: "Looking for 3D virtual booth pricing.",
        source: "contact_page",
      },
    });
    cleanupContactIds.push(created.id);
    expect(created.status).toBe("NEW");

    const updated = await prisma.contactMessage.update({
      where: { id: created.id },
      data: { status: "RESOLVED", internalNotes: "Proposal sent by team." },
    });
    expect(updated.status).toBe("RESOLVED");
    expect(updated.internalNotes).toBe("Proposal sent by team.");
  });

  it("tracks real PageView sessions cleanly without duplicate inflation", async () => {
    const sessionHash = `test-hash-${runId}`;
    cleanupSessionHashes.push(sessionHash);

    await prisma.pageView.createMany({
      data: [
        { path: "/", referrer: "Direct", sessionHash },
        { path: "/features", referrer: "google.com", sessionHash },
      ],
    });

    const distinctVisitors = await prisma.pageView.findMany({
      where: { sessionHash },
      distinct: ["sessionHash"],
    });
    expect(distinctVisitors.length).toBe(1);

    const totalHits = await prisma.pageView.count({ where: { sessionHash } });
    expect(totalHits).toBe(2);
  });

  it("enforces Newsletter unique email constraint and clean reactivation", async () => {
    const email = `sub-${runId}@example.com`;
    cleanupSubEmails.push(email);

    const sub = await prisma.newsletterSubscriber.create({
      data: {
        email,
        status: "ACTIVE",
        unsubscribeToken: crypto.randomUUID(),
      },
    });
    expect(sub.status).toBe("ACTIVE");

    await expect(
      prisma.newsletterSubscriber.create({
        data: {
          email,
          status: "ACTIVE",
          unsubscribeToken: crypto.randomUUID(),
        },
      })
    ).rejects.toThrow();
  });
});
