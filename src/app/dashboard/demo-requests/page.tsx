"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface DemoRow {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  eventType: string;
  expectedSize: string | null;
  preferredDate: string | null;
  message: string | null;
  status: string;
  createdAt: string;
}

export default function DashboardDemoRequestsPage() {
  const [rows, setRows] = useState<DemoRow[]>([]);

  async function load() {
    const res = await fetch("/api/demo-requests");
    const json = await res.json();
    setRows(json.demoRequests || []);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/demo-requests")
      .then((r) => r.json())
      .then((json) => {
        if (active) setRows(json.demoRequests || []);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: string) {
    await fetch("/api/demo-requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#20043E]">
          Demo Requests
        </h1>
        <p className="text-sm text-[#5B5866]">
          Track incoming Request Demo leads persisted in PostgreSQL.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        <table className="w-full min-w-[780px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
              <th scope="col" className="px-5 py-3.5">Lead</th>
              <th scope="col" className="px-4 py-3.5">Company</th>
              <th scope="col" className="px-4 py-3.5">Format &amp; Size</th>
              <th scope="col" className="px-4 py-3.5">Notes</th>
              <th scope="col" className="px-4 py-3.5">Status</th>
              <th scope="col" className="px-4 py-3.5">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEBF5]">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#20043E]">{r.name}</p>
                  <p className="text-xs text-[#5B5866]">{r.email}</p>
                </td>
                <td className="px-4 py-3.5">{r.company || "—"}</td>
                <td className="px-4 py-3.5">
                  <Badge>{r.eventType}</Badge>
                  {r.expectedSize && <p className="mt-1 text-xs text-[#5B5866]">{r.expectedSize}</p>}
                </td>
                <td className="px-4 py-3.5 max-w-xs text-xs text-[#3B3744]">
                  {r.message || "—"}
                </td>
                <td className="px-4 py-3.5">
                  <select
                    aria-label={`Status for ${r.name}`}
                    value={r.status}
                    onChange={(e) => updateStatus(r.id, e.target.value)}
                    className="rounded-lg border border-[#DFD6EE] bg-white px-2.5 py-1 text-xs font-semibold text-[#351064]"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </td>
                <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                  {formatDateTime(r.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
