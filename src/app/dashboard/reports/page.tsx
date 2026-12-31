"use client";

import { useEffect, useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface ReportSummary {
  totalEvents: number;
  registrationsCount: number;
  checkedInCount: number;
  sessionAttendanceCount: number;
  pollVotesCount: number;
  boothVisitsCount: number;
  brochureDownloads: number;
  meetingsCount: number;
  connectionsCount: number;
  messagesCount: number;
  revenueTotal: number;
  refundsTotal: number;
  eventsBreakdown: Array<{
    id: string;
    title: string;
    eventType: string;
    status: string;
    capacity: number;
    _count: { registrations: number; sessions: number; exhibitors: number; polls: number };
  }>;
}

export default function DashboardReportsPage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [events, setEvents] = useState<Array<{ id: string; title: string }>>([]);
  const [eventId, setEventId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    fetch("/api/events?scope=admin")
      .then((r) => r.json())
      .then((j) => setEvents(j.events || []));
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (eventId) params.set("eventId", eventId);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    fetch(`/api/reports?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (active) setSummary(json.summary || null);
      });
    return () => {
      active = false;
    };
  }, [eventId, from, to]);

  const exportUrl = (fmt: "csv" | "pdf") => {
    const params = new URLSearchParams({ format: fmt });
    if (eventId) params.set("eventId", eventId);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return `/api/reports?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Reporting &amp; Analytics
          </h1>
          <p className="text-sm text-[#5B5866]">
            Database-driven event performance, exhibitor engagement, and verified revenue exports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={exportUrl("csv")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-4 py-2 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF]"
          >
            <FileSpreadsheet className="h-4 w-4" /> Export CSV
          </a>
          <a
            href={exportUrl("pdf")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#351064] px-4 py-2 text-xs font-semibold text-white hover:bg-[#20043E]"
          >
            <Download className="h-4 w-4" /> Export PDF
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E7E1F0] bg-white p-4 sm:grid-cols-3">
        <div>
          <label htmlFor="rep-ev" className="block text-xs font-semibold mb-1">Filter by Event</label>
          <select
            id="rep-ev"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3 py-2 text-sm"
          >
            <option value="">All Events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.title}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rep-from" className="block text-xs font-semibold mb-1">From Date</label>
          <input
            id="rep-from"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="rep-to" className="block text-xs font-semibold mb-1">To Date</label>
          <input
            id="rep-to"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
          />
        </div>
      </div>

      {summary && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[
              ["Registrations", summary.registrationsCount],
              ["Checked-In Attendees", summary.checkedInCount],
              ["Session Participations", summary.sessionAttendanceCount],
              ["Live Poll Votes", summary.pollVotesCount],
              ["Exhibitor Booth Visits", summary.boothVisitsCount],
              ["Brochure Downloads", summary.brochureDownloads],
              ["1-to-1 Meetings", summary.meetingsCount],
              ["Verified Revenue", formatCurrency(summary.revenueTotal, "GBP")],
            ].map(([label, val]) => (
              <div key={String(label)} className="rounded-2xl border border-[#E7E1F0] bg-white p-4 shadow-xs">
                <p className="text-xs font-semibold text-[#5B5866]">{label}</p>
                <p className="mt-2 font-heading text-2xl font-bold text-[#20043E]">{val}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
            <h2 className="font-heading text-lg font-bold text-[#20043E]">
              Event Engagement Breakdown
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#EFEBF5] text-xs uppercase text-[#5B5866]">
                    <th scope="col" className="py-3 pr-4">Event</th>
                    <th scope="col" className="py-3 pr-4">Format</th>
                    <th scope="col" className="py-3 pr-4">Registrations</th>
                    <th scope="col" className="py-3 pr-4">Sessions</th>
                    <th scope="col" className="py-3 pr-4">Exhibitors</th>
                    <th scope="col" className="py-3">Polls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEBF5]">
                  {summary.eventsBreakdown.map((ev) => (
                    <tr key={ev.id}>
                      <td className="py-3 pr-4 font-semibold text-[#20043E]">{ev.title}</td>
                      <td className="py-3 pr-4">{ev.eventType}</td>
                      <td className="py-3 pr-4">{ev._count.registrations} / {ev.capacity}</td>
                      <td className="py-3 pr-4">{ev._count.sessions}</td>
                      <td className="py-3 pr-4">{ev._count.exhibitors}</td>
                      <td className="py-3">{ev._count.polls}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
