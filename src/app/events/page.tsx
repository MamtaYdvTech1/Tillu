import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import { EventStatus, EventVisibility } from "@prisma/client";
import { prisma, withDbTimeout } from "@/lib/db/prisma";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { AnimatedHeading } from "@/components/ui/ScrollReveal";
import { GlobalCosmicCanvas, MagneticButton, TiltCard } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live & Upcoming Events",
  description:
    "Browse hybrid, virtual, and in-person conferences, trade shows, and career expos powered by Tillu.",
};

export default async function EventsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const type = sp.type?.toUpperCase() || "";

  let events: Awaited<ReturnType<typeof fetchEvents>> = [];
  try {
    events = await withDbTimeout(fetchEvents(q, type), 1500);
  } catch {
    // Graceful empty list when database is offline
  }

  async function fetchEvents(search: string, eventType: string) {
    return prisma.event.findMany({
      where: {
        deletedAt: null,
        visibility: EventVisibility.PUBLIC,
        status: {
          in: [
            EventStatus.PUBLISHED,
            EventStatus.REGISTRATION_OPEN,
            EventStatus.LIVE,
            EventStatus.COMPLETED,
          ],
        },
        ...(eventType && ["VIRTUAL", "IN_PERSON", "HYBRID"].includes(eventType)
          ? { eventType: eventType as "VIRTUAL" | "IN_PERSON" | "HYBRID" }
          : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { summary: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: { startDate: "asc" },
      include: {
        category: true,
        _count: { select: { registrations: true, sessions: true, exhibitors: true } },
      },
    });
  }

  return (
    <div className="tillu-theme-shell relative flex min-h-screen flex-col bg-[#09051A]">
      <GlobalCosmicCanvas />
      <div className="relative z-10 flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="relative isolate overflow-hidden py-12 md:py-16 border-b border-[#C9A7FF]/20">
          <div
            aria-hidden="true"
            className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-90 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_45%,black_46%,transparent_100%)]"
          />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <AnimatedHeading
              as="h1"
              className="font-heading text-3xl sm:text-4xl font-bold text-[#FFC400]"
            >
              Live &amp; Upcoming Events
            </AnimatedHeading>
            <p className="mt-2 max-w-2xl text-base text-[#EAD5FF]">
              Register to receive your QR ticket, explore interactive 3D virtual venues, vote in live polls, and network with peers.
            </p>

            {/* Search & Filter Form */}
            <search className="mt-6">
              <form method="GET" action="/events" className="flex flex-col sm:flex-row gap-3 max-w-2xl">
                <label htmlFor="ev-search" className="visually-hidden">
                  Search events
                </label>
                <input
                  id="ev-search"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="Search events by keyword..."
                  className="tillu-input tillu-input-cosmic flex-1 min-h-[44px] rounded-full px-5 text-sm"
                />
                <label htmlFor="ev-type-filter" className="visually-hidden">
                  Event Format
                </label>
                <select
                  id="ev-type-filter"
                  name="type"
                  defaultValue={type}
                  className="tillu-input-cosmic min-h-[44px] rounded-full px-5 text-sm font-medium"
                >
                  <option value="">All Formats</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="VIRTUAL">Virtual</option>
                  <option value="IN_PERSON">In-Person</option>
                </select>
                <MagneticButton strength={5} hoverScale={1.04}>
                  <button
                    type="submit"
                    className="tillu-shimmer-btn min-h-[44px] rounded-full bg-[#FFC400] px-6 text-sm font-bold text-[#1E053D] hover:bg-[#eab308] cursor-pointer"
                  >
                    Filter
                  </button>
                </MagneticButton>
              </form>
            </search>
          </div>
        </section>

        <section className="relative isolate overflow-hidden py-12 md:py-16">
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {events.length === 0 ? (
              <div className="tillu-card-cosmic rounded-2xl p-12 text-center">
                <p className="text-sm font-medium text-[#EFE7FF]">No public events match your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {events.map((ev) => (
                  <TiltCard key={ev.id} liftY={-8} tiltStrength={6} glowColor="rgba(255, 196, 0, 0.22)" className="rounded-2xl">
                    <article
                      className="tillu-card-cosmic group flex h-full flex-col overflow-hidden rounded-2xl"
                    >
                    <div className="relative overflow-hidden bg-[#16022E]">
                      <Image
                        src={ev.bannerImage || "/images/solution-hybrid.jpg"}
                        alt={ev.title}
                        width={640}
                        height={380}
                        className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <Badge variant={ev.status === "LIVE" ? "green" : "purple"}>
                          {ev.status === "LIVE" ? "LIVE NOW" : ev.eventType}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between text-xs text-[#C9A7FF]">
                        <span>{ev.category?.name || ev.eventType}</span>
                        <span className="font-bold text-[#FFC400]">
                          {Number(ev.ticketPrice) === 0
                            ? "Free"
                            : formatCurrency(ev.ticketPrice.toString(), ev.currency)}
                        </span>
                      </div>

                      <h2 className="mt-2 font-heading text-lg font-bold text-white group-hover:text-[#FFC400] transition-colors">
                        <Link href={`/events/${ev.slug}`}>
                          {ev.title}
                        </Link>
                      </h2>
                      <p className="mt-2 flex-1 text-sm text-[#E0D2FF] line-clamp-3">
                        {ev.summary}
                      </p>

                      <div className="mt-4 space-y-1.5 border-t border-[#C9A7FF]/20 pt-4 text-xs text-[#DFD2FF]">
                        <p className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-[#FFC400]" aria-hidden="true" />
                          {formatDateTime(ev.startDate)}
                        </p>
                        <p className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-[#FFC400]" aria-hidden="true" />
                          {ev.venueName || "Tillu Virtual Venue"}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center gap-2.5">
                        <Link
                          href={`/events/${ev.slug}`}
                          className="tillu-shimmer-btn flex-1 inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#FFC400] px-4 text-xs font-bold text-[#1A0338] hover:bg-[#ffe066]"
                        >
                          Details &amp; Register
                        </Link>
                        <Link
                          href={`/events/${ev.slug}/venue`}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full border border-[#FFC400]/45 bg-[#2A0557] px-4 text-xs font-semibold text-[#FFC400] hover:bg-[#3B0876]"
                        >
                          Venue <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                  </TiltCard>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
      <BackToTopButton />
      </div>
    </div>
  );
}
