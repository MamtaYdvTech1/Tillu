"use client";

import { useEffect, useState } from "react";
import { Search, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface RegRow {
  id: string;
  registrationCode: string;
  status: string;
  ticketType: string;
  attendanceMode: string;
  createdAt: string;
  user: { id: string; name: string; email: string; company: string | null };
  event: { id: string; title: string; slug: string };
  ticket: { ticketNumber: string; isUsed: boolean } | null;
}

export default function DashboardRegistrationsPage() {
  const [rows, setRows] = useState<RegRow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/registrations?scope=admin");
    const json = await res.json();
    setRows(json.registrations || []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/registrations?scope=admin")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setRows(json.registrations || []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAction(id: string, action: "CHECK_IN" | "CANCEL") {
    const res = await fetch(`/api/registrations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) load();
  }

  const filtered = rows.filter(
    (r) =>
      !query ||
      r.registrationCode.toLowerCase().includes(query.toLowerCase()) ||
      r.user.name.toLowerCase().includes(query.toLowerCase()) ||
      r.user.email.toLowerCase().includes(query.toLowerCase()) ||
      r.event.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#20043E]">
          Registrations &amp; Ticket Check-In
        </h1>
        <p className="text-sm text-[#5B5866]">
          Verify attendee registration IDs, check in guests with QR tickets, or manage cancellations.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search registration ID, attendee, or event..."
          className="tillu-input w-full min-h-[42px] rounded-xl border border-[#E7E1F0] bg-white pl-10 pr-4 text-sm"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#5B5866]">Loading registrations...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B5866]">No registrations found.</div>
        ) : (
          <table className="w-full min-w-[780px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="px-5 py-3.5">Code / Ticket</th>
                <th scope="col" className="px-4 py-3.5">Attendee</th>
                <th scope="col" className="px-4 py-3.5">Event</th>
                <th scope="col" className="px-4 py-3.5">Mode</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Registered</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-xs font-bold text-[#351064]">
                      {r.registrationCode}
                    </p>
                    <p className="text-[11px] text-[#5B5866]">
                      {r.ticket?.ticketNumber || "No ticket"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#20043E]">{r.user.name}</p>
                    <p className="text-xs text-[#5B5866]">{r.user.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#20043E]">{r.event.title}</td>
                  <td className="px-4 py-3.5">
                    <Badge>{r.attendanceMode}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        r.status === "CHECKED_IN"
                          ? "green"
                          : r.status === "CANCELLED"
                          ? "red"
                          : "purple"
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                    {formatDateTime(r.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2">
                    {r.status === "CONFIRMED" && (
                      <button
                        type="button"
                        onClick={() => handleAction(r.id, "CHECK_IN")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Check In
                      </button>
                    )}
                    {r.status !== "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() => handleAction(r.id, "CANCEL")}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
