"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Ticket, Calendar, ExternalLink, XCircle, Printer, Users } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface MyRegistration {
  id: string;
  registrationCode: string;
  status: string;
  attendanceMode: string;
  ticketType: string;
  event: {
    id: string;
    title: string;
    slug: string;
    startDate: string;
    venueName: string | null;
    sessions: Array<{ id: string; title: string; startTime: string }>;
  };
  ticket: {
    ticketNumber: string;
    qrDataUrl: string | null;
  } | null;
}

export default function MyEventsPage() {
  const { data: session, status } = useSession();
  const [registrations, setRegistrations] = useState<MyRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/registrations");
    if (res.ok) {
      const json = await res.json();
      setRegistrations(json.registrations || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    if (status === "authenticated") {
      fetch("/api/registrations")
        .then((r) => (r.ok ? r.json() : { registrations: [] }))
        .then((json) => {
          if (!active) return;
          setRegistrations(json.registrations || []);
          setLoading(false);
        });
    } else if (status === "unauthenticated") {
      Promise.resolve().then(() => {
        if (active) setLoading(false);
      });
    }
    return () => {
      active = false;
    };
  }, [status]);

  async function cancelReg(id: string) {
    setConfirmCancelId(null);
    const res = await fetch(`/api/registrations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CANCEL" }),
    });
    if (res.ok) load();
  }

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold">
            My Events &amp; QR Tickets
          </h1>
          <p className="mt-1 text-sm text-[#5B5866]">
            Access your digital event passes, schedules, live sessions, and virtual venues.
          </p>
        </div>
        {session?.user && (
          <div className="flex flex-wrap gap-2">
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-4 py-2 text-xs font-semibold"
            >
              Browse Events
            </Link>
            <Link
              href="/networking"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-4 py-2 text-xs font-semibold text-white"
            >
              <Users className="h-3.5 w-3.5" /> Networking Hub
            </Link>
          </div>
        )}
      </div>

      {session?.user && !loading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">
              Registrations
            </p>
            <p className="mt-2 font-heading text-2xl font-bold">{registrations.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">
              Active Passes
            </p>
            <p className="mt-2 font-heading text-2xl font-bold">
              {registrations.filter((r) => r.status !== "CANCELLED").length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-4 col-span-2 sm:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">
              Upcoming Sessions
            </p>
            <p className="mt-2 font-heading text-2xl font-bold">
              {registrations.reduce((sum, r) => sum + r.event.sessions.length, 0)}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E7E1F0] bg-white p-10 text-center text-sm text-[#5B5866]">
          Loading your tickets...
        </div>
      ) : registrations.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E1F0] bg-white p-10 text-center space-y-4">
          <Ticket className="mx-auto h-8 w-8 adm-accent" />
          <p className="text-sm text-[#5B5866]">You haven&apos;t registered for any events yet.</p>
          <Link
            href="/events"
            className="inline-flex rounded-full bg-[#351064] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Browse Live Events
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {registrations.map((reg) => (
            <article
              key={reg.id}
              className="rounded-2xl border border-[#E7E1F0] bg-white p-6 grid grid-cols-1 gap-6 md:grid-cols-12 items-center"
            >
              <div className="md:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={reg.status === "CANCELLED" ? "red" : "green"}>
                    {reg.status}
                  </Badge>
                  <Badge>{reg.attendanceMode}</Badge>
                  <span className="font-mono text-xs font-bold adm-accent">
                    {reg.registrationCode}
                  </span>
                </div>
                <h2 className="font-heading text-xl font-bold">{reg.event.title}</h2>
                <p className="text-xs text-[#5B5866] flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 adm-accent" />
                  {formatDateTime(reg.event.startDate)} · {reg.event.venueName || "Virtual Atrium"}
                </p>

                {reg.event.sessions.length > 0 && (
                  <div className="pt-2">
                    <p className="text-xs font-bold adm-accent">Event Sessions:</p>
                    <ul className="mt-1 space-y-1 text-xs text-[#5B5866]">
                      {reg.event.sessions.slice(0, 3).map((s) => (
                        <li key={s.id}>
                          <Link href={`/sessions/${s.id}`} className="hover:underline">
                            • {s.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap gap-2.5">
                  <Link
                    href={`/events/${reg.event.slug}/venue`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Enter Virtual Venue <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print / Save Ticket
                  </button>
                  {reg.status !== "CANCELLED" &&
                    (confirmCancelId === reg.id ? (
                      <button
                        type="button"
                        onClick={() => cancelReg(reg.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Confirm Cancel
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(reg.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    ))}
                </div>
              </div>

              {reg.ticket?.qrDataUrl && (
                <div className="md:col-span-4 flex flex-col items-center justify-center rounded-2xl border border-[#EFEBF5] bg-[#F8F7FA] p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={reg.ticket.qrDataUrl}
                    alt={`QR ticket ${reg.ticket.ticketNumber}`}
                    width={140}
                    height={140}
                    className="rounded-lg bg-white p-2"
                  />
                  <p className="mt-2 font-mono text-xs font-bold">
                    {reg.ticket.ticketNumber}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );

  if (status === "authenticated" && session?.user) {
    return (
      <DashboardShell
        user={{
          name: session.user.name || "Attendee",
          email: session.user.email || "",
          role: session.user.role,
          roleLabel: session.user.roleLabel || session.user.role,
        }}
      >
        {content}
      </DashboardShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FA]">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {status === "unauthenticated" ? (
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-10 text-center space-y-4">
            <h1 className="font-heading text-2xl font-bold text-[#20043E]">
              My Events &amp; QR Tickets
            </h1>
            <p className="text-sm text-[#5B5866]">
              Sign in to view your registered events and QR tickets.
            </p>
            <Link
              href="/login?callbackUrl=/my-events"
              className="inline-flex rounded-full bg-[#351064] px-6 py-2.5 text-sm font-semibold text-white"
            >
              Sign In
            </Link>
          </div>
        ) : (
          content
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
