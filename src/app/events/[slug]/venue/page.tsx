import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApprovalStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { VirtualVenueClient } from "@/components/venue/VirtualVenueClient";
import { GlobalCosmicCanvas } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug } });
  return {
    title: event ? `${event.title} — Virtual Venue` : "Virtual Venue",
  };
}

export default async function VirtualVenuePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ zone?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const session = await auth();

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      sessions: {
        orderBy: { startTime: "asc" },
        include: { speakers: { include: { speaker: true } } },
      },
      exhibitors: {
        where: { deletedAt: null, status: ApprovalStatus.APPROVED },
        include: { booth: true, products: true, brochures: true },
      },
      sponsors: {
        where: { deletedAt: null, status: ApprovalStatus.APPROVED },
        include: { package: true },
      },
      polls: {
        orderBy: { createdAt: "desc" },
        include: {
          options: {
            orderBy: { sortOrder: "asc" },
            include: { _count: { select: { votes: true } } },
          },
          _count: { select: { votes: true } },
        },
      },
    },
  });

  if (!event || event.deletedAt) {
    notFound();
  }

  const validZones = ["lobby", "exhibit-hall", "auditorium", "single-stand", "networking"] as const;
  const initialZone = validZones.includes(sp.zone as (typeof validZones)[number])
    ? (sp.zone as (typeof validZones)[number])
    : "lobby";

  return (
    <div className="relative flex min-h-screen flex-col bg-[#160326]">
      <GlobalCosmicCanvas />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1">
          <VirtualVenueClient
            event={{
              id: event.id,
              title: event.title,
              slug: event.slug,
              virtualLobbyTitle: event.virtualLobbyTitle,
              venueName: event.venueName,
            }}
            initialZone={initialZone}
            sessions={event.sessions.map((s) => ({
              id: s.id,
              title: s.title,
              description: s.description,
              track: s.track,
              roomName: s.roomName,
              startTime: s.startTime.toISOString(),
              isLive: s.isLive,
              speakers: s.speakers,
            }))}
            exhibitors={event.exhibitors}
            sponsors={event.sponsors}
            initialPolls={event.polls}
            userId={session?.user?.id || null}
          />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
