import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Users, Video, Store, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { EventRegisterPanel } from "@/components/events/EventRegisterPanel";
import { formatDateTime } from "@/lib/utils";
import { GlobalCosmicCanvas } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug } });
  if (!event || event.deletedAt) return { title: "Event Not Found" };
  return { title: event.title, description: event.summary };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      category: true,
      sessions: {
        orderBy: { startTime: "asc" },
        include: { speakers: { include: { speaker: true } } },
      },
      speakers: true,
      exhibitors: {
        where: { deletedAt: null, status: "APPROVED" },
        include: { booth: true },
      },
      _count: { select: { registrations: true } },
    },
  });

  if (!event || event.deletedAt) {
    notFound();
  }

  const existingReg = session?.user
    ? await prisma.eventRegistration.findUnique({
        where: { eventId_userId: { eventId: event.id, userId: session.user.id } },
        include: { ticket: true },
      })
    : null;

  const customFields = Array.isArray(event.customFields)
    ? (event.customFields as Array<{
        key: string;
        label: string;
        type: "text" | "select";
        options?: string[];
        required?: boolean;
      }>)
    : [];

  return (
    <div className="tillu-theme-shell relative flex min-h-screen flex-col bg-[#09051A]">
      <GlobalCosmicCanvas />
      <div className="relative z-10 flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="py-10 md:py-14 border-b border-[#C9A7FF]/20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Breadcrumbs
              tone="dark"
              items={[{ label: "Events", href: "/events" }, { label: event.title }]}
            />

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={event.status === "LIVE" ? "green" : "purple"}>
                    {event.status}
                  </Badge>
                  <Badge>{event.eventType}</Badge>
                  {event.category && <Badge variant="gray">{event.category.name}</Badge>}
                </div>

                <h1 className="mt-4 font-heading text-3xl sm:text-4xl font-bold text-[#FFC400]">
                  {event.title}
                </h1>
                <p className="mt-3 text-base leading-relaxed text-[#E4D7FF]">
                  {event.summary}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs text-[#EFE7FF]">
                  <div className="tillu-card-cosmic rounded-xl p-3.5 flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-[#FFC400] shrink-0" />
                    <span>{formatDateTime(event.startDate)}</span>
                  </div>
                  <div className="tillu-card-cosmic rounded-xl p-3.5 flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-[#FFC400] shrink-0" />
                    <span>{event.venueName || "Tillu Virtual Atrium"}</span>
                  </div>
                  <div className="tillu-card-cosmic rounded-xl p-3.5 flex items-center gap-2.5">
                    <Users className="h-4 w-4 text-[#FFC400] shrink-0" />
                    <span>{event._count.registrations} / {event.capacity} Registered</span>
                  </div>
                </div>

                <div className="mt-6 overflow-hidden rounded-2xl border border-[#C9A7FF]/30 bg-[#16022E] shadow-sm">
                  <Image
                    src={event.bannerImage || "/images/solution-hybrid.jpg"}
                    alt={event.title}
                    width={900}
                    height={500}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <EventRegisterPanel
                  eventId={event.id}
                  eventSlug={event.slug}
                  eventType={event.eventType}
                  customFields={customFields}
                  existingRegistration={
                    existingReg
                      ? {
                          id: existingReg.id,
                          registrationCode: existingReg.registrationCode,
                          status: existingReg.status,
                          ticketNumber: existingReg.ticket?.ticketNumber,
                          qrDataUrl: existingReg.ticket?.qrDataUrl,
                        }
                      : null
                  }
                />

                <Link
                  href={`/events/${event.slug}/venue`}
                  className="tillu-shimmer-btn flex w-full min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#FFC400] px-6 text-sm font-bold text-[#1A0338] hover:bg-[#ffe066]"
                >
                  Open Interactive 3D Virtual Venue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Description, Agenda & Exhibitors */}
        <section className="py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-3xl">
              <h2 className="font-heading text-2xl font-bold text-[#FFC400]">
                About This Event
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#E4D7FF]">
                {event.description}
              </p>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold text-white flex items-center gap-2">
                <Video className="h-5 w-5 text-[#FFC400]" aria-hidden="true" />
                Event Agenda &amp; Sessions
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {event.sessions.map((s) => (
                  <div
                    key={s.id}
                    className="tillu-card-cosmic rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={s.isLive ? "green" : "purple"}>
                          {s.isLive ? "LIVE NOW" : s.track}
                        </Badge>
                        <span className="text-xs text-[#DFD2FF]">
                          {formatDateTime(s.startTime)}
                        </span>
                      </div>
                      <h3 className="mt-3 font-heading text-base font-bold text-white">
                        {s.title}
                      </h3>
                      {s.description && (
                        <p className="mt-1.5 text-xs text-[#E0D2FF] leading-relaxed">
                          {s.description}
                        </p>
                      )}
                      {s.speakers.length > 0 && (
                        <p className="mt-3 text-xs font-semibold text-[#FFC400]">
                          Speakers: {s.speakers.map((sp) => sp.speaker.name).join(", ")}
                        </p>
                      )}
                    </div>
                    <div className="mt-4">
                      <Link
                        href={`/sessions/${s.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFC400] hover:underline"
                      >
                        Join Live Session &amp; Q&amp;A <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {event.exhibitors.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl font-bold text-white flex items-center gap-2">
                  <Store className="h-5 w-5 text-[#FFC400]" aria-hidden="true" />
                  Featured Exhibitors
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {event.exhibitors.map((ex) => (
                    <div
                      key={ex.id}
                      className="tillu-card-cosmic rounded-2xl p-5"
                    >
                      <span className="text-xs font-semibold text-[#FFC400]">
                        {ex.booth?.boothNumber || "Virtual Stand"}
                      </span>
                      <h3 className="mt-1 font-heading text-base font-bold text-white">
                        {ex.companyName}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#E0D2FF] line-clamp-2">
                        {ex.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
      </div>
    </div>
  );
}
