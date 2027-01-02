import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, isSuperAdmin, writeAuditLog } from "@/lib/auth/permissions";
import { jsonError, sanitizePlainText } from "@/lib/security/rate-limit";
import { getEmailProviderStatus } from "@/lib/email";
import { getStripeConfigReport } from "@/lib/payments/stripe";
import { getLiveKitStatus } from "@/lib/streaming/livekit";
import { getS3Status } from "@/lib/storage/s3";
import { SITE_CONFIG } from "@/config/site";

const DEFAULT_SITE_SETTINGS = {
  siteName: SITE_CONFIG.name,
  tagline: SITE_CONFIG.tagline,
  supportEmail: SITE_CONFIG.email,
  supportPhone: SITE_CONFIG.phone,
  ukAddress: SITE_CONFIG.addresses[0].line,
  indiaAddress: SITE_CONFIG.addresses[1].line,
  linkedinUrl: "https://www.linkedin.com/company/tilluevents",
  twitterUrl: "https://x.com/tilluevents",
  youtubeUrl: "https://www.youtube.com/@tilluevents",
  defaultSeoTitle: "Tillu | The Hybrid, In-Person & Virtual Event Platform",
  defaultSeoDescription:
    "Tillu is an all-in-one hybrid, in-person and virtual events platform helping organizers create memorable event experiences.",
  defaultTheme: "light",
  notifyOnEnquiry: true,
  notifyOnNewsletter: true,
  enforceStrongPasswords: true,
  maintenanceMode: false,
  sessionTimeoutHours: 168,
};

const DEFAULT_PAGE_METADATA = [
  {
    path: "/",
    label: "Homepage",
    title: "Tillu | The Hybrid, In-Person & Virtual Event Platform",
    description:
      "Immersive 3D virtual venues, hybrid matchmaking, live streaming webinars, and customizable event apps.",
    ogImage: "/images/hero-venue.jpg",
  },
  {
    path: "/features",
    label: "Features",
    title: "Features | Tillu Event Platform",
    description:
      "3D virtual environments, live chat, polls, Q&A, dynamic agenda, private meeting rooms, and HD voice/video calls.",
    ogImage: "/images/venue-auditorium.jpg",
  },
  {
    path: "/pricing",
    label: "Pricing",
    title: "Pricing | Tillu Event Platform",
    description:
      "Hosted by Tillu and Self Managed transparent plans for conferences, trade shows, and virtual expos.",
    ogImage: "/images/solution-hybrid.jpg",
  },
  {
    path: "/about-us",
    label: "About Us",
    title: "About Us | Tillu Event Platform",
    description:
      "Meet the international team building customizable hybrid, in-person, and 3D virtual event software.",
    ogImage: "/images/about-hero.png",
  },
  {
    path: "/gallery",
    label: "Gallery",
    title: "Gallery | Tillu Event Platform",
    description:
      "Explore 3D lobbies, exhibition halls, auditoriums, sponsor rooms, and interactive booths.",
    ogImage: "/images/gallery/exhibit-hall-overview.png",
  },
  {
    path: "/blog",
    label: "Blog",
    title: "Blog | Tillu Event Platform",
    description:
      "Event strategy articles, hybrid trade show playbooks, and audience engagement guides.",
    ogImage: "/images/blog/online-events-tips.jpg",
  },
  {
    path: "/contact",
    label: "Contact Us",
    title: "Contact Us | Tillu Event Platform",
    description:
      "Reach Tillu teams in Southampton, Basingstoke, and Thane for product walkthroughs and custom demos.",
    ogImage: "/images/contact-hero.png",
  },
  {
    path: "/solutions",
    label: "All Solutions",
    title: "Explore All Solutions | Tillu Event Platform",
    description:
      "Industry-specific event platforms for trade shows, universities, HR career fairs, and enterprise teams.",
    ogImage: "/images/solution-virtual.jpg",
  },
];

export async function GET() {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return jsonError("Unauthorized", 403);
  }

  const [siteSetting, pageSetting] = await Promise.all([
    prisma.platformSetting.findUnique({ where: { key: "site_config" } }),
    prisma.platformSetting.findUnique({ where: { key: "page_metadata" } }),
  ]);

  const savedSite =
    siteSetting?.value && typeof siteSetting.value === "object"
      ? (siteSetting.value as Record<string, unknown>)
      : {};
  const savedPages = Array.isArray(pageSetting?.value)
    ? (pageSetting.value as typeof DEFAULT_PAGE_METADATA)
    : DEFAULT_PAGE_METADATA;

  const emailStatus = getEmailProviderStatus();
  const stripeStatus = getStripeConfigReport();
  const livekitStatus = getLiveKitStatus();
  const s3Status = getS3Status();
  const superAdmin = isSuperAdmin(session.user.role);

  return NextResponse.json({
    siteConfig: { ...DEFAULT_SITE_SETTINGS, ...savedSite },
    pageMetadata: savedPages,
    canEditSettings: superAdmin,
    integrations: superAdmin
      ? {
          email: emailStatus,
          stripe: stripeStatus,
          livekit: livekitStatus,
          s3: s3Status,
        }
      : {
          email: { configured: emailStatus.configured, provider: emailStatus.provider },
          stripe: {
            configured: stripeStatus.configured,
            webhookConfigured: stripeStatus.webhookConfigured,
          },
          livekit: { configured: livekitStatus.configured },
          s3: { configured: s3Status.configured },
        },
  });
}

export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    return jsonError("Only a Super Admin can modify platform settings and SEO metadata.", 403);
  }

  let body: { key?: "site_config" | "page_metadata"; value?: unknown } & Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const targetKey = body.key === "page_metadata" ? "page_metadata" : "site_config";

  if (targetKey === "page_metadata") {
    if (!Array.isArray(body.value)) {
      return jsonError("pageMetadata array is required", 400);
    }
    const sanitized = body.value.map((entry: Record<string, unknown>) => ({
      path: String(entry.path || "/"),
      label: sanitizePlainText(String(entry.label || "Page")),
      title: sanitizePlainText(String(entry.title || "")),
      description: sanitizePlainText(String(entry.description || "")),
      ogImage: String(entry.ogImage || "").trim(),
    }));
    const updated = await prisma.platformSetting.upsert({
      where: { key: "page_metadata" },
      update: { value: sanitized as object },
      create: { key: "page_metadata", value: sanitized as object },
    });
    await writeAuditLog({
      userId: session.user.id,
      action: "PAGE_METADATA_UPDATED",
      entityType: "PlatformSetting",
      entityId: updated.id,
      details: { count: sanitized.length },
    });
    return NextResponse.json({ pageMetadata: updated.value });
  }

  const payload =
    body.value && typeof body.value === "object"
      ? (body.value as Record<string, unknown>)
      : body;

  const updated = await prisma.platformSetting.upsert({
    where: { key: "site_config" },
    update: { value: payload as object },
    create: { key: "site_config", value: payload as object },
  });

  await writeAuditLog({
    userId: session.user.id,
    action: "PLATFORM_SETTINGS_UPDATED",
    entityType: "PlatformSetting",
    entityId: updated.id,
  });

  return NextResponse.json({ siteConfig: updated.value });
}
