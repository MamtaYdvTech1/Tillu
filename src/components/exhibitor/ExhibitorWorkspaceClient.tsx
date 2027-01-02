"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Store, Eye, FileText, Package, CheckCircle2, AlertCircle, Save, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface ExhibitorItem {
  id: string;
  companyName: string;
  tagline: string | null;
  description: string;
  websiteUrl: string | null;
  status: string;
  event: { id: string; title: string; slug: string; startDate: string; status: string };
  booth: { boothNumber: string; welcomeNote: string | null } | null;
  products: Array<{ id: string; name: string }>;
  brochures: Array<{ id: string; title: string; downloadCount: number }>;
  visits: Array<{
    id: string;
    action: string;
    createdAt: string;
    user: { name: string; email: string; company: string | null } | null;
  }>;
  _count: { visits: number; products: number; brochures: number };
}

interface Totals {
  totalVisits: number;
  totalProducts: number;
  totalBrochures: number;
  totalDownloads: number;
}

export function ExhibitorWorkspaceClient() {
  const [exhibitors, setExhibitors] = useState<ExhibitorItem[]>([]);
  const [totals, setTotals] = useState<Totals>({
    totalVisits: 0,
    totalProducts: 0,
    totalBrochures: 0,
    totalDownloads: 0,
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{
    exhibitorId: string;
    tagline: string;
    description: string;
    websiteUrl: string;
    welcomeNote: string;
  } | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/exhibitor/workspace");
    if (res.ok) {
      const json = await res.json();
      setExhibitors(json.exhibitors || []);
      setTotals(json.totals || { totalVisits: 0, totalProducts: 0, totalBrochures: 0, totalDownloads: 0 });
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/exhibitor/workspace")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active) return;
        if (json) {
          setExhibitors(json.exhibitors || []);
          setTotals(json.totals || { totalVisits: 0, totalProducts: 0, totalBrochures: 0, totalDownloads: 0 });
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setNotice(null);
    const res = await fetch("/api/exhibitor/workspace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Unable to update booth." });
      return;
    }
    setNotice({ type: "success", text: "Booth profile updated cleanly." });
    setEditing(null);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold">Exhibitor Workspace</h1>
          <p className="mt-1 text-sm text-[#5B5866]">
            Manage your virtual booths, brochures, products, and live visitor interactions.
          </p>
        </div>
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-4 py-2 text-xs font-semibold"
        >
          Browse Events <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "error"
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-emerald-300 bg-emerald-50 text-emerald-700"
          }`}
        >
          {notice.type === "error" ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Booth Visits", value: totals.totalVisits, icon: Eye },
          { label: "Brochure Downloads", value: totals.totalDownloads, icon: FileText },
          { label: "Showcased Products", value: totals.totalProducts, icon: Package },
          { label: "Active Booths", value: exhibitors.length, icon: Store },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-2xl border border-[#E7E1F0] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">{kpi.label}</p>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5ECFF]">
                  <Icon className="h-4 w-4 adm-accent" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-heading text-2xl sm:text-3xl font-bold">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {editing && (
        <form onSubmit={saveProfile} className="rounded-2xl border border-[#E7E1F0] bg-white p-6 space-y-4">
          <h2 className="font-heading text-base font-bold">Edit Booth Profile</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Tagline</label>
              <input
                value={editing.tagline}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Website URL</label>
              <input
                value={editing.websiteUrl}
                onChange={(e) => setEditing({ ...editing, websiteUrl: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Company Description</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Booth Welcome Note</label>
              <input
                value={editing.welcomeNote}
                onChange={(e) => setEditing({ ...editing, welcomeNote: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Changes
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#DFD6EE] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-[#E7E1F0] bg-white" />
      ) : exhibitors.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E1F0] bg-white p-10 text-center space-y-3">
          <p className="text-sm text-[#5B5866]">No exhibitor booths are linked to your account yet.</p>
          <Link href="/events" className="inline-flex rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white">
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {exhibitors.map((ex) => (
            <div key={ex.id} className="rounded-2xl border border-[#E7E1F0] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-lg font-bold">{ex.companyName}</h2>
                    <Badge variant={ex.status === "APPROVED" ? "green" : ex.status === "PENDING" ? "yellow" : "red"}>
                      {ex.status}
                    </Badge>
                    {ex.booth && <Badge variant="gray">{ex.booth.boothNumber}</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-[#5B5866]">
                    Event: <strong>{ex.event.title}</strong> · {formatDateTime(ex.event.startDate)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        exhibitorId: ex.id,
                        tagline: ex.tagline || "",
                        description: ex.description,
                        websiteUrl: ex.websiteUrl || "",
                        welcomeNote: ex.booth?.welcomeNote || "",
                      })
                    }
                    className="rounded-full border border-[#DFD6EE] px-4 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Edit Booth Profile
                  </button>
                  <Link
                    href={`/events/${ex.event.slug}/venue`}
                    className="rounded-full bg-[#351064] px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Open Venue
                  </Link>
                </div>
              </div>

              <p className="text-sm text-[#5B5866]">{ex.description}</p>

              {ex.visits.length > 0 && (
                <div className="border-t border-[#EFEBF5] pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5B5866] mb-2">
                    Recent Booth Interactions
                  </p>
                  <div className="space-y-1.5">
                    {ex.visits.slice(0, 5).map((v) => (
                      <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 text-xs rounded-xl bg-[#F8F7FA] px-3 py-2">
                        <span>
                          <strong>{v.user?.name || "Visitor"}</strong> ({v.action})
                          {v.user?.company ? ` · ${v.user.company}` : ""}
                        </span>
                        <span className="text-[#5B5866]">{formatDateTime(v.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
