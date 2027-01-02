"use client";

import { useEffect, useState } from "react";
import { Search, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface OrgRow {
  name: string;
  members: number;
  exhibitors: number;
  sponsors: number;
  events: number;
  contactEmails: string[];
}

export default function DashboardOrganizationsPage() {
  const [orgs, setOrgs] = useState<OrgRow[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let active = true;
    const params = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    fetch(`/api/organizations${params}`)
      .then(async (r) => {
        const json = await r.json().catch(() => ({}));
        if (!active) return;
        if (!r.ok) {
          setError(json.error || "Unable to load organizations.");
          setOrgs([]);
          setLoading(false);
          return;
        }
        setError(null);
        setOrgs(json.organizations || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("Network error while loading organizations.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [q, retryTick]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Organizations Directory</h1>
        <p className="mt-1 text-sm text-[#5B5866]">
          Aggregated directly from active user accounts, exhibitors, sponsors, and organized events in PostgreSQL ({orgs.length} organizations).
        </p>
      </div>

      <div className="rounded-2xl border border-[#E7E1F0] bg-white p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search organization or contact email..."
            className="w-full rounded-xl border border-[#DFD6EE] pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white">
        {error ? (
          <div role="alert" className="p-8 text-center space-y-3">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setRetryTick((t) => t + 1);
              }}
              className="rounded-full bg-[#351064] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg adm-surface-alt" />
            ))}
          </div>
        ) : orgs.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5B5866]">
            No organizations match your search.
          </div>
        ) : (
          <table className="w-full min-w-[700px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-[11px] uppercase tracking-wider">
                <th scope="col" className="px-5 py-3.5">Organization</th>
                <th scope="col" className="px-4 py-3.5">Accounts</th>
                <th scope="col" className="px-4 py-3.5">Events</th>
                <th scope="col" className="px-4 py-3.5">Exhibitors</th>
                <th scope="col" className="px-4 py-3.5">Sponsors</th>
                <th scope="col" className="px-4 py-3.5">Primary Contacts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {orgs.map((o) => (
                <tr key={o.name}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5ECFF]">
                        <Building2 className="h-4 w-4 adm-accent" aria-hidden="true" />
                      </span>
                      <span className="font-semibold">{o.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><Badge>{o.members}</Badge></td>
                  <td className="px-4 py-3.5">{o.events}</td>
                  <td className="px-4 py-3.5">{o.exhibitors}</td>
                  <td className="px-4 py-3.5">{o.sponsors}</td>
                  <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                    {o.contactEmails.join(", ") || "—"}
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
