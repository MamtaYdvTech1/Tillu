"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { io } from "socket.io-client";
import { MagneticButton, TiltCard } from "@/components/motion/MotionPrimitives";
import {
  Building2,
  Store,
  Video,
  Users,
  Bell,
  Download,
  BarChart3,
  ExternalLink,
  CheckCircle2,
  Send,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

type VenueZone = "lobby" | "exhibit-hall" | "auditorium" | "single-stand" | "networking";

interface PollOptionDTO {
  id: string;
  text: string;
  _count: { votes: number };
}

interface PollDTO {
  id: string;
  question: string;
  status: "OPEN" | "CLOSED" | "DRAFT";
  options: PollOptionDTO[];
  _count: { votes: number };
}

interface ExhibitorDTO {
  id: string;
  companyName: string;
  tagline: string | null;
  description: string;
  bannerUrl: string | null;
  websiteUrl: string | null;
  contactEmail: string;
  industry: string | null;
  booth: {
    boothNumber: string;
    welcomeNote: string | null;
    backdropUrl: string | null;
  } | null;
  products: Array<{ id: string; name: string; description: string }>;
  brochures: Array<{ id: string; title: string; fileUrl: string; downloadCount: number }>;
}

interface SessionDTO {
  id: string;
  title: string;
  description: string | null;
  track: string;
  roomName: string;
  startTime: string;
  isLive: boolean;
  speakers: Array<{ speaker: { name: string; title: string; company: string | null } }>;
}

interface SponsorDTO {
  id: string;
  companyName: string;
  placement: string;
  websiteUrl: string | null;
  bannerUrl: string | null;
  package: { name: string; tier: string } | null;
}

export function VirtualVenueClient({
  event,
  initialZone,
  sessions,
  exhibitors,
  sponsors,
  initialPolls,
  userId,
}: {
  event: {
    id: string;
    title: string;
    slug: string;
    virtualLobbyTitle: string | null;
    venueName: string | null;
  };
  initialZone: VenueZone;
  sessions: SessionDTO[];
  exhibitors: ExhibitorDTO[];
  sponsors: SponsorDTO[];
  initialPolls: PollDTO[];
  userId: string | null;
}) {
  const [zone, setZone] = useState<VenueZone>(initialZone);
  const [selectedExhibitorId, setSelectedExhibitorId] = useState<string>(
    exhibitors[0]?.id || ""
  );
  const [polls, setPolls] = useState<PollDTO[]>(initialPolls);
  const [votedPollIds, setVotedPollIds] = useState<Record<string, boolean>>({});
  const [pollNotice, setPollNotice] = useState<string | null>(null);
  const [leadNotes, setLeadNotes] = useState("");
  const [leadSent, setLeadSent] = useState<string | null>(null);
  const [liveNotifs, setLiveNotifs] = useState<Array<{ title: string; body: string }>>([]);

  useEffect(() => {
    const socket = io({ path: "/socket.io" });
    socket.emit("join:event", event.id);
    if (userId) socket.emit("join:user", userId);

    socket.on("poll:updated", (updated: PollDTO) => {
      setPolls((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    });
    socket.on("poll:created", (created: PollDTO) => {
      setPolls((prev) => [created, ...prev]);
    });
    socket.on("notification:new", (notif: { title: string; body: string }) => {
      setLiveNotifs((prev) => [notif, ...prev].slice(0, 5));
    });

    return () => {
      socket.disconnect();
    };
  }, [event.id, userId]);

  const activeExhibitor =
    exhibitors.find((e) => e.id === selectedExhibitorId) || exhibitors[0] || null;

  async function enterStand(exhibitorId: string) {
    setSelectedExhibitorId(exhibitorId);
    setZone("single-stand");
    setLeadSent(null);
    await fetch(`/api/exhibitors/${exhibitorId}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "VISIT" }),
    }).catch(() => {});
  }

  async function downloadBrochure(exhibitorId: string, brochureId: string, fileUrl: string) {
    await fetch(`/api/exhibitors/${exhibitorId}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "BROCHURE_DOWNLOAD", brochureId }),
    }).catch(() => {});
    window.open(fileUrl, "_blank", "noopener,noreferrer");
  }

  async function submitBoothLead(e: React.FormEvent) {
    e.preventDefault();
    if (!activeExhibitor) return;
    const res = await fetch(`/api/exhibitors/${activeExhibitor.id}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "LEAD_CAPTURE",
        leadNotes: leadNotes || "Requested product follow-up from virtual stand",
      }),
    });
    if (res.ok) {
      setLeadSent("Request captured! The exhibitor team has received your inquiry.");
      setLeadNotes("");
    }
  }

  async function votePoll(pollId: string, optionId: string) {
    setPollNotice(null);
    const res = await fetch(`/api/polls/${pollId}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId }),
    });
    const json = await res.json();
    if (!res.ok) {
      setPollNotice(json.error || "Unable to submit vote.");
      return;
    }
    setVotedPollIds((prev) => ({ ...prev, [pollId]: true }));
    if (json.poll) {
      setPolls((prev) => prev.map((p) => (p.id === json.poll.id ? json.poll : p)));
    }
    setPollNotice("Vote recorded in real time!");
  }

  async function trackSponsorClick(sponsorId: string, url: string | null) {
    await fetch("/api/sponsors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sponsorId, trackClick: true }),
    }).catch(() => {});
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }

  const zones: Array<{ id: VenueZone; label: string; icon: typeof Building2 }> = [
    { id: "lobby", label: "Lobby", icon: Building2 },
    { id: "exhibit-hall", label: "Exhibit Hall", icon: Store },
    { id: "auditorium", label: "Auditorium", icon: Video },
    { id: "single-stand", label: "Single Stand", icon: Store },
    { id: "networking", label: "Networking", icon: Users },
  ];

  const zoneImages: Record<VenueZone, string> = {
    lobby: "/images/venue-lobby.jpg",
    "exhibit-hall": "/images/venue-exhibit.jpg",
    auditorium: "/images/venue-auditorium.jpg",
    "single-stand": activeExhibitor?.booth?.backdropUrl || "/images/venue-stand.jpg",
    networking: "/images/venue-networking.jpg",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Venue Bar */}
      <div className="tillu-glass-panel flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="green">Virtual Venue Live</Badge>
            <span className="text-xs font-medium text-[#EAD5FF]">
              {event.virtualLobbyTitle || event.venueName || "Interactive 3D Venue"}
            </span>
          </div>
          <h1 className="mt-1.5 font-heading text-xl sm:text-2xl font-bold text-[#FFC400]">
            {event.title}
          </h1>
        </div>

        {/* Zone Switcher Tabs with Shared-Layout Gold Pill */}
        <div
          role="tablist"
          aria-label="Virtual Venue Zones"
          className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1"
        >
          {zones.map((z) => {
            const Icon = z.icon;
            const active = zone === z.id;
            return (
              <MagneticButton key={z.id} strength={4} hoverScale={1.03}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setZone(z.id)}
                  className={`relative inline-flex shrink-0 min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "text-[#160326]"
                      : "border border-[#C9A7FF]/30 bg-[#2A0557]/70 text-[#F8F4FF] hover:border-[#F3D58A]/60 hover:bg-[#351064]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="virtual-venue-zone-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#FFC400] shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{z.label}</span>
                </button>
              </MagneticButton>
            );
          })}
        </div>
      </div>

      {liveNotifs.length > 0 && (
        <div className="tillu-glass-panel rounded-xl px-4 py-3 text-xs text-[#F8F4FF] flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#FFC400] shrink-0" />
          <span>
            <strong className="text-[#F3D58A]">{liveNotifs[0].title}:</strong> {liveNotifs[0].body}
          </span>
        </div>
      )}

      {/* Interactive 3D Stage Viewport with Spatial Hotspots */}
      <TiltCard
        liftY={-4}
        tiltStrength={3.5}
        glowColor="rgba(214, 179, 106, 0.16)"
        className="rounded-3xl"
      >
        <div className="relative overflow-hidden rounded-3xl border border-[#C9A7FF]/35 bg-[#16032C] shadow-[0_24px_60px_rgba(12,0,28,0.5)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={zone}
              initial={{ opacity: 0.72, scale: 1.015 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.72 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                src={zoneImages[zone]}
                alt={`${zone} architectural venue view`}
                width={1400}
                height={720}
                className="aspect-[16/8] min-h-[260px] w-full object-cover opacity-92"
              />
            </motion.div>
          </AnimatePresence>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#16032C]/85 via-[#16032C]/20 to-transparent" />

          {/* Interactive Spatial Hotspots */}
          {zone === "lobby" && (
            <div className="absolute inset-x-4 bottom-4 sm:inset-x-8 sm:bottom-6 z-20 flex flex-wrap items-center justify-between gap-3">
              <div className="text-white">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FFC400]">
                  Welcome Atrium
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold">
                  Navigate to Any Live Zone
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <MagneticButton strength={4} hoverScale={1.04}>
                  <button
                    type="button"
                    onClick={() => setZone("auditorium")}
                    className="tillu-shimmer-btn rounded-full bg-[#FFC400] px-4 py-2 text-xs font-bold text-[#20043E] shadow-md hover:bg-[#eab308] cursor-pointer"
                  >
                    Enter Auditorium ({sessions.length} Sessions)
                  </button>
                </MagneticButton>
                <MagneticButton strength={4} hoverScale={1.04}>
                  <button
                    type="button"
                    onClick={() => setZone("exhibit-hall")}
                    className="rounded-full border border-[#FFC400]/60 bg-[#2A0557]/90 px-4 py-2 text-xs font-bold text-[#FFC400] shadow-md hover:bg-[#3B0876] cursor-pointer"
                  >
                    Visit Exhibit Hall ({exhibitors.length} Booths)
                  </button>
                </MagneticButton>
                <MagneticButton strength={4} hoverScale={1.04}>
                  <button
                    type="button"
                    onClick={() => setZone("networking")}
                    className="rounded-full bg-[#351064]/90 border border-[#C9A7FF]/45 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#20043E] cursor-pointer"
                  >
                    Networking Lounge
                  </button>
                </MagneticButton>
              </div>
            </div>
          )}
        </div>
      </TiltCard>

      {/* Zone Content Area */}
      {zone === "lobby" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="tillu-card-cosmic lg:col-span-8 rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#FFC400]">
              Live &amp; Upcoming Sessions
            </h2>
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#C9A7FF]/25 bg-[#180333]/85 p-4 transition-colors hover:border-[#FFC400]/55"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={s.isLive ? "green" : "purple"}>
                      {s.isLive ? "LIVE NOW" : s.track}
                    </Badge>
                    <span className="text-xs text-[#DFD2FF]">{s.roomName}</span>
                  </div>
                  <p className="mt-1.5 font-semibold text-sm text-white">{s.title}</p>
                  <p className="text-xs text-[#C9A7FF]">{formatDateTime(s.startTime)}</p>
                </div>
                <Link
                  href={`/sessions/${s.id}`}
                  className="tillu-shimmer-btn inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#FFC400] px-4 py-2 text-xs font-bold text-[#1A0338] hover:bg-[#ffe066]"
                >
                  Join Session <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>

          <div className="tillu-card-cosmic lg:col-span-4 rounded-2xl p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#FFC400]">
              Event Sponsors
            </h2>
            {sponsors.length === 0 ? (
              <p className="text-xs text-[#DFD2FF]">No featured sponsors listed yet.</p>
            ) : (
              sponsors.map((sp) => (
                <div
                  key={sp.id}
                  className="rounded-xl border border-[#C9A7FF]/25 bg-[#180333]/85 p-4 space-y-2 transition-colors hover:border-[#FFC400]/55"
                >
                  <Badge>{sp.package?.tier || sp.placement}</Badge>
                  <p className="font-heading text-sm font-bold text-white">
                    {sp.companyName}
                  </p>
                  <button
                    type="button"
                    onClick={() => trackSponsorClick(sp.id, sp.websiteUrl)}
                    className="text-xs font-semibold text-[#FFC400] hover:underline cursor-pointer"
                  >
                    Visit Sponsor Website →
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {zone === "exhibit-hall" && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {exhibitors.length === 0 ? (
            <div className="tillu-card-cosmic col-span-full rounded-2xl p-8 text-center text-sm text-[#DFD2FF]">
              No approved exhibitor booths yet.
            </div>
          ) : (
            exhibitors.map((ex) => (
              <TiltCard key={ex.id} liftY={-8} tiltStrength={6} glowColor="rgba(255, 196, 0, 0.22)" className="rounded-2xl">
                <article
                  className="tillu-card-cosmic group flex h-full flex-col overflow-hidden rounded-2xl"
                >
                  <Image
                    src={ex.bannerUrl || "/images/venue-stand.jpg"}
                    alt={ex.companyName}
                    width={600}
                    height={340}
                    className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-semibold text-[#FFC400]">
                      {ex.booth?.boothNumber || "Virtual Stand"}
                    </span>
                    <h2 className="mt-1 font-heading text-lg font-bold text-white group-hover:text-[#FFC400] transition-colors">
                      {ex.companyName}
                    </h2>
                    <p className="mt-1.5 flex-1 text-xs text-[#E0D2FF] leading-relaxed">
                      {ex.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => enterStand(ex.id)}
                      className="tillu-shimmer-btn mt-4 w-full min-h-[40px] rounded-full bg-[#FFC400] px-4 text-xs font-bold text-[#1A0338] hover:bg-[#ffe066] cursor-pointer"
                    >
                      Visit Single Stand
                    </button>
                  </div>
                </article>
              </TiltCard>
            ))
          )}
        </div>
      )}

      {zone === "auditorium" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#FFC400]">
              Auditorium Schedule &amp; Live Streams
            </h2>
            {sessions.map((s) => (
              <div
                key={s.id}
                className="tillu-card-cosmic rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={s.isLive ? "green" : "purple"}>
                    {s.isLive ? "LIVE BROADCAST" : s.track}
                  </Badge>
                  <span className="text-xs text-[#DFD2FF] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[#FFC400]" /> {formatDateTime(s.startTime)}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-lg font-bold text-white">
                  {s.title}
                </h3>
                {s.description && (
                  <p className="mt-1.5 text-sm text-[#E0D2FF]">{s.description}</p>
                )}
                {s.speakers.length > 0 && (
                  <p className="mt-3 text-xs font-semibold text-[#FFC400]">
                    Featuring:{" "}
                    {s.speakers
                      .map((sp) => `${sp.speaker.name} (${sp.speaker.title})`)
                      .join(" · ")}
                  </p>
                )}
                <div className="mt-4">
                  <Link
                    href={`/sessions/${s.id}`}
                    className="tillu-shimmer-btn inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#FFC400] px-5 text-xs font-bold text-[#1A0338] hover:bg-[#ffe066]"
                  >
                    <Video className="h-3.5 w-3.5" /> Enter Live Session &amp; Q&amp;A
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Live WebSocket Polls */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#FFC400] flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#FFC400]" /> Live Polls
            </h2>
            {pollNotice && (
              <p role="status" className="rounded-xl border border-[#FFC400]/35 bg-[#2A0557] px-4 py-2 text-xs font-semibold text-[#FFC400]">
                {pollNotice}
              </p>
            )}
            {polls.map((poll) => {
              const total = Math.max(1, poll._count.votes);
              const disabled = poll.status !== "OPEN" || votedPollIds[poll.id];
              return (
                <div
                  key={poll.id}
                  className="tillu-card-cosmic rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-heading text-sm font-bold text-white">
                      {poll.question}
                    </h3>
                    <Badge variant={poll.status === "OPEN" ? "green" : "gray"}>
                      {poll.status}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    {poll.options.map((opt) => {
                      const pct =
                        poll._count.votes > 0
                          ? Math.round((opt._count.votes / total) * 100)
                          : 0;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => votePoll(poll.id, opt.id)}
                          className="w-full text-left rounded-xl border border-[#C9A7FF]/25 bg-[#180333]/85 p-3 transition-colors hover:border-[#FFC400]/70 disabled:cursor-default cursor-pointer"
                        >
                          <div className="flex justify-between text-xs font-semibold text-[#EFE7FF]">
                            <span>{opt.text}</span>
                            <span className="text-[#FFC400]">{opt._count.votes} ({pct}%)</span>
                          </div>
                          <div className="mt-1.5 h-2 w-full rounded-full bg-[#351064]">
                            <div
                              className="h-2 rounded-full bg-[#FFC400] transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-[#C9A7FF]">
                    Total responses: {poll._count.votes} · Updates live via WebSockets
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {zone === "single-stand" && activeExhibitor && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <div className="tillu-card-cosmic rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge>{activeExhibitor.booth?.boothNumber || "Stand"}</Badge>
                {exhibitors.length > 1 && (
                  <select
                    aria-label="Switch exhibitor stand"
                    value={activeExhibitor.id}
                    onChange={(e) => enterStand(e.target.value)}
                    className="tillu-input-cosmic rounded-lg px-3 py-1 text-xs font-semibold"
                  >
                    {exhibitors.map((ex) => (
                      <option key={ex.id} value={ex.id}>{ex.companyName}</option>
                    ))}
                  </select>
                )}
              </div>

              <h2 className="mt-3 font-heading text-2xl font-bold text-[#FFC400]">
                {activeExhibitor.companyName}
              </h2>
              {activeExhibitor.tagline && (
                <p className="text-sm font-semibold text-[#F3D58A]">
                  {activeExhibitor.tagline}
                </p>
              )}
              <p className="mt-3 text-sm leading-relaxed text-[#E4D7FF]">
                {activeExhibitor.booth?.welcomeNote || activeExhibitor.description}
              </p>

              {/* Products */}
              {activeExhibitor.products.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#FFC400]">
                    Featured Solutions &amp; Products
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeExhibitor.products.map((prod) => (
                      <div key={prod.id} className="rounded-xl border border-[#C9A7FF]/25 bg-[#180333]/85 p-4">
                        <p className="font-bold text-sm text-white">{prod.name}</p>
                        <p className="mt-1 text-xs text-[#DFD2FF]">{prod.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Brochures */}
              {activeExhibitor.brochures.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#FFC400]">
                    Downloadable Brochures
                  </h3>
                  <div className="mt-3 space-y-2">
                    {activeExhibitor.brochures.map((br) => (
                      <div
                        key={br.id}
                        className="flex items-center justify-between rounded-xl border border-[#C9A7FF]/25 bg-[#180333]/85 p-3.5"
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">{br.title}</p>
                          <p className="text-xs text-[#C9A7FF]">{br.downloadCount} downloads</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadBrochure(activeExhibitor.id, br.id, br.fileUrl)}
                          className="tillu-shimmer-btn inline-flex items-center gap-1.5 rounded-full bg-[#FFC400] px-4 py-2 text-xs font-bold text-[#1A0338] hover:bg-[#ffe066] cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" /> Download PDF
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={submitBoothLead}
              className="tillu-card-cosmic rounded-2xl p-6 space-y-4"
            >
              <h3 className="font-heading text-lg font-bold text-[#FFC400]">
                Request Info / Book Stand Meeting
              </h3>
              <p className="text-xs text-[#DFD2FF]">
                Leave a note for {activeExhibitor.companyName} ({activeExhibitor.contactEmail}).
              </p>
              <textarea
                rows={3}
                value={leadNotes}
                onChange={(e) => setLeadNotes(e.target.value)}
                placeholder="Ask about pricing, live demo availability, or technical integrations..."
                className="tillu-input tillu-input-cosmic w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="tillu-shimmer-btn w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-full bg-[#FFC400] px-5 text-xs font-bold text-[#1A0338] hover:bg-[#ffe066] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" /> Send Booth Inquiry
              </button>
              {leadSent && (
                <p role="status" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {leadSent}
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      {zone === "networking" && (
        <div className="tillu-glass-panel rounded-2xl p-8 text-center space-y-4 text-white">
          <h2 className="font-heading text-2xl font-bold text-[#FFC400]">
            Networking &amp; AI Matchmaking Lounge
          </h2>
          <p className="mx-auto max-w-xl text-sm text-[#EAD5FF]">
            Discover attendees with shared interests, send connection requests, exchange private WebSocket messages, and schedule 1-to-1 video meetings.
          </p>
          <div>
            <MagneticButton strength={6} hoverScale={1.04}>
              <Link
                href="/networking"
                className="tillu-shimmer-btn inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#FFC400] px-7 text-sm font-bold text-[#160326] hover:bg-[#eab308]"
              >
                <Users className="h-4 w-4" /> Open Full Networking Hub
              </Link>
            </MagneticButton>
          </div>
        </div>
      )}
    </div>
  );
}
