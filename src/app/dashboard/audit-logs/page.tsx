"use client";

import { useEffect, useState } from "react";
import { Search, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown>;
  createdAt: string;
  user: { name: string; email: string } | null;
}

export default function DashboardAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [entityTypes, setEntityTypes] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [entityType, setEntityType] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [accessDenied, setAccessDenied] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "25" });
    if (q.trim()) params.set("q", q.trim());
    if (entityType) params.set("entityType", entityType);
    fetch(`/api/audit-logs?${params.toString()}`)
      .then(async (r) => {
        const json = await r.json().catch(() => ({}));
        if (!active) return;
        if (!r.ok) {
          setAccessDenied(json.error || "Only Super Admins can view full audit logs.");
          setLogs([]);
          return;
        }
        setAccessDenied(null);
        setLogs(json.logs || []);
        setEntityTypes(json.entityTypes || []);
        setTotalPages(json.totalPages ?? 1);
        setTotal(json.total ?? 0);
      });
    return () => {
      active = false;
    };
  }, [q, entityType, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Security &amp; Activity Audit Logs
          </h1>
          <p className="text-sm text-[#5B5866]">
            Immutable server-timestamped trail of authentication, RBAC, CMS, and configuration changes ({total} records).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#351064]">
          <ShieldAlert className="h-3.5 w-3.5" /> Read-Only Ledger
        </span>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#E7E1F0] bg-white p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search by action, entity type, or admin email..."
            className="w-full rounded-xl border border-[#DFD6EE] pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <select
          aria-label="Filter by entity type"
          value={entityType}
          onChange={(e) => {
            setPage(1);
            setEntityType(e.target.value);
          }}
          className="rounded-xl border border-[#DFD6EE] bg-white px-3 py-2 text-xs font-semibold text-[#351064]"
        >
          <option value="">All Entities</option>
          {entityTypes.map((et) => (
            <option key={et} value={et}>
              {et}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        {accessDenied ? (
          <div role="alert" className="p-8 text-center text-sm font-medium text-amber-800 bg-amber-50/70">
            {accessDenied}
          </div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B5866]">
            No audit log entries match your filter.
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="px-5 py-3.5">Action</th>
                <th scope="col" className="px-4 py-3.5">Entity</th>
                <th scope="col" className="px-4 py-3.5">Actor</th>
                <th scope="col" className="px-4 py-3.5">Details</th>
                <th scope="col" className="px-4 py-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-3.5 font-semibold text-[#351064]">{log.action}</td>
                  <td className="px-4 py-3.5">
                    <Badge>{log.entityType}</Badge>
                  </td>
                  <td className="px-4 py-3.5">{log.user?.email || "System / Public"}</td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-[#5B5866] max-w-xs truncate">
                    {JSON.stringify(log.details)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                    {formatDateTime(log.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#5B5866]">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-full border border-[#DFD6EE] px-3.5 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-full border border-[#DFD6EE] px-3.5 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
