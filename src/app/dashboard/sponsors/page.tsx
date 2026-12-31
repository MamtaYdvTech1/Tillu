"use client";

import { useEffect, useState } from "react";
import { Check, X, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface SponsorRow {
  id: string;
  companyName: string;
  placement: string;
  impressions: number;
  clicks: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  event: { id: string; title: string };
  package: { name: string; tier: string } | null;
}

export default function DashboardSponsorsPage() {
  const [sponsors, setSponsors] = useState<SponsorRow[]>([]);
  const [events, setEvents] = useState<Array<{ id: string; title: string }>>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [eventId, setEventId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [placement, setPlacement] = useState("Lobby Banner");

  async function load() {
    const [spRes, evRes] = await Promise.all([
      fetch("/api/sponsors?scope=admin"),
      fetch("/api/events?scope=admin"),
    ]);
    const spJson = await spRes.json();
    const evJson = await evRes.json();
    setSponsors(spJson.sponsors || []);
    setEvents(evJson.events || []);
    if (!eventId && evJson.events?.[0]?.id) setEventId(evJson.events[0].id);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/sponsors?scope=admin").then((r) => r.json()),
      fetch("/api/events?scope=admin").then((r) => r.json()),
    ]).then(([spJson, evJson]) => {
      if (!active) return;
      setSponsors(spJson.sponsors || []);
      setEvents(evJson.events || []);
      if (evJson.events?.[0]?.id) setEventId((prev) => prev || evJson.events[0].id);
    });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: "APPROVED" | "REJECTED") {
    const res = await fetch("/api/sponsors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) load();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/sponsors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, companyName, placement }),
    });
    if (res.ok) {
      setShowAdd(false);
      setCompanyName("");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Sponsors &amp; Packages
          </h1>
          <p className="text-sm text-[#5B5866]">
            Approve sponsor placements and track banner impressions and clicks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Sponsor
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="rounded-2xl border border-[#DFD6EE] bg-white p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="sp-ev" className="block text-xs font-semibold mb-1">Event</label>
              <select
                id="sp-ev"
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
              <label htmlFor="sp-name" className="block text-xs font-semibold mb-1">Sponsor Company</label>
              <input
                id="sp-name"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="sp-place" className="block text-xs font-semibold mb-1">Placement</label>
              <input
                id="sp-place"
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button type="submit" className="rounded-full bg-[#351064] px-6 py-2 text-xs font-semibold text-white cursor-pointer">
            Save Sponsor
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
              <th scope="col" className="px-5 py-3.5">Sponsor</th>
              <th scope="col" className="px-4 py-3.5">Event</th>
              <th scope="col" className="px-4 py-3.5">Placement</th>
              <th scope="col" className="px-4 py-3.5">Impressions / Clicks</th>
              <th scope="col" className="px-4 py-3.5">Status</th>
              <th scope="col" className="px-4 py-3.5 text-right">Approval</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEBF5]">
            {sponsors.map((sp) => (
              <tr key={sp.id}>
                <td className="px-5 py-3.5 font-semibold text-[#20043E]">
                  {sp.companyName}
                  {sp.package && (
                    <span className="block text-xs font-normal text-[#5B5866]">
                      {sp.package.name}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-[#20043E]">{sp.event.title}</td>
                <td className="px-4 py-3.5 text-[#5B5866]">{sp.placement}</td>
                <td className="px-4 py-3.5 text-[#351064] font-semibold">
                  {sp.impressions} / {sp.clicks}
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={sp.status === "APPROVED" ? "green" : sp.status === "REJECTED" ? "red" : "yellow"}>
                    {sp.status}
                  </Badge>
                </td>
                <td className="px-4 py-3.5 text-right space-x-2">
                  {sp.status !== "APPROVED" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(sp.id, "APPROVED")}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}
                  {sp.status !== "REJECTED" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(sp.id, "REJECTED")}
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
