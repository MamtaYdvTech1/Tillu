"use client";

import { useEffect, useState } from "react";
import { Check, X, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ExhibitorRow {
  id: string;
  companyName: string;
  contactEmail: string;
  industry: string | null;
  status: "PENDING" | "APPROVED" | "REJECTED";
  event: { id: string; title: string };
  booth: { boothNumber: string } | null;
  _count: { visits: number };
}

interface EventOption {
  id: string;
  title: string;
}

export default function DashboardExhibitorsPage() {
  const [exhibitors, setExhibitors] = useState<ExhibitorRow[]>([]);
  const [events, setEvents] = useState<EventOption[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [eventId, setEventId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [description, setDescription] = useState("");
  const [boothNumber, setBoothNumber] = useState("Hall A - Stand 110");

  async function load() {
    const [exRes, evRes] = await Promise.all([
      fetch("/api/exhibitors?scope=admin"),
      fetch("/api/events?scope=admin"),
    ]);
    const exJson = await exRes.json();
    const evJson = await evRes.json();
    setExhibitors(exJson.exhibitors || []);
    setEvents(evJson.events || []);
    if (!eventId && evJson.events?.[0]?.id) {
      setEventId(evJson.events[0].id);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/exhibitors?scope=admin").then((r) => r.json()),
      fetch("/api/events?scope=admin").then((r) => r.json()),
    ]).then(([exJson, evJson]) => {
      if (!active) return;
      setExhibitors(exJson.exhibitors || []);
      setEvents(evJson.events || []);
      if (evJson.events?.[0]?.id) {
        setEventId((prev) => prev || evJson.events[0].id);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: "APPROVED" | "REJECTED") {
    const res = await fetch("/api/exhibitors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) load();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/exhibitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId,
        companyName,
        contactEmail,
        description,
        boothNumber,
      }),
    });
    if (res.ok) {
      setShowAdd(false);
      setCompanyName("");
      setContactEmail("");
      setDescription("");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Exhibitors &amp; Booth Approvals
          </h1>
          <p className="text-sm text-[#5B5866]">
            Review exhibitor booth applications, assign stands, and monitor booth visitor counts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#20043E] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Exhibitor
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="rounded-2xl border border-[#DFD6EE] bg-white p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ex-ev" className="block text-xs font-semibold mb-1">Event</label>
              <select
                id="ex-ev"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3 py-2 text-sm"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ex-name" className="block text-xs font-semibold mb-1">Company Name</label>
              <input
                id="ex-name"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ex-email" className="block text-xs font-semibold mb-1">Contact Email</label>
              <input
                id="ex-email"
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ex-booth" className="block text-xs font-semibold mb-1">Booth Number</label>
              <input
                id="ex-booth"
                value={boothNumber}
                onChange={(e) => setBoothNumber(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="ex-desc" className="block text-xs font-semibold mb-1">Description</label>
            <textarea
              id="ex-desc"
              required
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#351064] px-6 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Save Exhibitor
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
              <th scope="col" className="px-5 py-3.5">Company</th>
              <th scope="col" className="px-4 py-3.5">Event</th>
              <th scope="col" className="px-4 py-3.5">Booth</th>
              <th scope="col" className="px-4 py-3.5">Visits</th>
              <th scope="col" className="px-4 py-3.5">Status</th>
              <th scope="col" className="px-4 py-3.5 text-right">Approval</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEBF5]">
            {exhibitors.map((ex) => (
              <tr key={ex.id}>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#20043E]">{ex.companyName}</p>
                  <p className="text-xs text-[#5B5866]">{ex.contactEmail}</p>
                </td>
                <td className="px-4 py-3.5 text-[#20043E]">{ex.event.title}</td>
                <td className="px-4 py-3.5 text-[#5B5866]">{ex.booth?.boothNumber || "—"}</td>
                <td className="px-4 py-3.5 font-semibold text-[#351064]">{ex._count.visits}</td>
                <td className="px-4 py-3.5">
                  <Badge
                    variant={
                      ex.status === "APPROVED"
                        ? "green"
                        : ex.status === "REJECTED"
                        ? "red"
                        : "yellow"
                    }
                  >
                    {ex.status}
                  </Badge>
                </td>
                <td className="px-4 py-3.5 text-right space-x-2">
                  {ex.status !== "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(ex.id, "APPROVED")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}
                  {ex.status !== "REJECTED" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(ex.id, "REJECTED")}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
