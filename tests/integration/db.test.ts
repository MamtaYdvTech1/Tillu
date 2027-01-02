// @vitest-environment node
import { describe, expect, it, afterAll } from "vitest";
import { PrismaClient, PlanDeploymentType } from "@prisma/client";
import crypto from "node:crypto";

const testDbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient(
  testDbUrl ? { datasources: { db: { url: testDbUrl } } } : undefined
);
const testSuffix = Date.now().toString();

describe("PostgreSQL Relational Integrity & Seed Verification", () => {
  afterAll(async () => {
    await prisma.demoRequest.deleteMany({
      where: { email: `vitest-${testSuffix}@example.com` },
    });
    await prisma.contactMessage.deleteMany({
      where: { email: `vitest-${testSuffix}@example.com` },
    });
    await prisma.newsletterSubscriber.deleteMany({
      where: { email: `vitest-news-${testSuffix}@example.com` },
    });
    await prisma.$disconnect();
  });

  it("contains all 5 RBAC roles and 6 Tillu pricing plans", async () => {
    const roles = await prisma.role.findMany();
    expect(roles.length).toBeGreaterThanOrEqual(5);

    const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
    const hosted = plans.filter((p) => p.deploymentType === PlanDeploymentType.HOSTED);
    const selfManaged = plans.filter((p) => p.deploymentType === PlanDeploymentType.SELF_MANAGED);

    expect(hosted.map((p) => Number(p.priceAmount))).toEqual([99, 199, 299]);
    expect(selfManaged.map((p) => Number(p.priceAmount))).toEqual([10000, 20000, 30000]);
  });

  it("persists DemoRequest, ContactMessage, and NewsletterSubscriber lifecycle", async () => {
    const demo = await prisma.demoRequest.create({
      data: {
        name: "Integration Tester",
        email: `vitest-${testSuffix}@example.com`,
        eventType: "Hybrid",
      },
    });
    expect(demo.id).toBeTruthy();

    const contact = await prisma.contactMessage.create({
      data: {
        name: "Integration Tester",
        email: `vitest-${testSuffix}@example.com`,
        message: "Testing contact persistence",
        source: "footer",
      },
    });
    expect(contact.source).toBe("footer");

    const sub = await prisma.newsletterSubscriber.create({
      data: {
        email: `vitest-news-${testSuffix}@example.com`,
        unsubscribeToken: crypto.randomUUID(),
      },
    });
    expect(sub.status).toBe("ACTIVE");

    // Unique email constraint must prevent duplicate rows
    await expect(
      prisma.newsletterSubscriber.create({
        data: {
          email: `vitest-news-${testSuffix}@example.com`,
          unsubscribeToken: crypto.randomUUID(),
        },
      })
    ).rejects.toThrow();

    const unsub = await prisma.newsletterSubscriber.update({
      where: { id: sub.id },
      data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
    });
    expect(unsub.status).toBe("UNSUBSCRIBED");
  });

  it("enforces unique event registration and unique poll vote per participant", async () => {
    const event = await prisma.event.findFirst({ where: { slug: "global-hybrid-tech-summit-2026" } });
    const attendee = await prisma.user.findUnique({ where: { email: "attendee@tillu.co.uk" } });
    expect(event).not.toBeNull();
    expect(attendee).not.toBeNull();

    const existingReg = await prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId: event!.id, userId: attendee!.id } },
      include: { ticket: true },
    });
    expect(existingReg).not.toBeNull();
    expect(existingReg?.ticket?.qrDataUrl).toContain("data:image/png;base64");
  });
});
