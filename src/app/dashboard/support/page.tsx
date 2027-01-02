"use client";

import { useEffect, useState } from "react";
import {
  LifeBuoy,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Download,
  Mail,
  Save,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface TicketRow {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  source: string;
  status: "NEW" | "CONTACTED" | "RESOLVED" | string;
  internalNotes: string | null;
  createdAt: string;
}

function statusBadgeVariant(status: string): "yellow" | "purple" | "green" | "gray" {
  if (status === "NEW") return "yellow";
  if (status === "CONTACTED") return "purple";
  if (status === "RESOLVED") return "green";
  return "gray";
}

function statusLabel(status: string) {
  if (status === "NEW") return "Open";
  if (status === "CONTACTED") return "In Progress";
  if (status === "RESOLVED") return "Resolved";
  return status;
}

export default function DashboardSupportPage() {
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [statusFilter, setStatusFilter] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [statusDraft, setStatusDraft] = useState("NEW");
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (statusFilter) params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());

    fetch(`/api/contact?${params.toString()}`)
      .then(async (r) => {
        const json = await r.json().catch(() => ({}));
        if (!active) return;
        if (!r.ok) {
          setError(json.error || "Unable to load support tickets.");
          setLoading(false);
          return;
        }
        setError(null);
        const list: TicketRow[] = json.messages || [];
        setTickets(list);
        setStatusCounts(json.statusCounts || {});
        setTotalPages(json.totalPages ?? 1);
        setLoading(false);
        setSelectedId((prev) => {
          if (prev && list.some((t) => t.id === prev)) return prev;
          return list[0]?.id || null;
        });
      })
      .catch(() => {
        if (active) {
          setError("Network error while loading support tickets.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, statusFilter, query, retryTick]);

  const selected = tickets.find((t) => t.id === selectedId) || null;

  function openTicket(t: TicketRow) {
    setSelectedId(t.id);
    setStatusDraft(t.status);
    setNotesDraft(t.internalNotes || "");
    setNotice(null);
  }

  async function saveTicketUpdate() {
    if (!selected) return;
    setSaving(true);
    setNotice(null);
    const res = await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selected.id,
        status: statusDraft,
        internalNotes: notesDraft,
      }),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setNotice(json.error || "Unable to update ticket.");
      return;
    }
    setNotice("Ticket status & internal notes saved to PostgreSQL.");
    setRetryTick((t) => t + 1);
  }

  async function deleteTicket(id: string) {
    setConfirmDeleteId(null);
    const res = await fetch(`/api/contact?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) {
      setNotice("Unable to delete ticket.");
      return;
    }
    setNotice("Ticket removed and audit log recorded.");
    setSelectedId(null);
    setRetryTick((t) => t + 1);
  }

  const openCount = statusCounts.NEW ?? 0;
  const inProgressCount = statusCounts.CONTACTED ?? 0;
  const resolvedCount = statusCounts.RESOLVED ?? 0;
  const totalCount = openCount + inProgressCount + resolvedCount;

  const exportUrl = `/api/contact?format=csv${statusFilter ? `&status=${statusFilter}` : ""}${query.trim() ? `&q=${encodeURIComponent(query.trim())}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Support Tickets</h1>
          <p className="mt-1 text-sm adm-muted">
            Triage customer enquiries, track resolution statuses, record internal agent notes, and export support logs.
          </p>
        </div>
        <a
          href={exportUrl}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold adm-btn-outline"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV
        </a>
      </div>

      {notice && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold adm-card">
          <CheckCircle2 className="h-4 w-4 shrink-0 adm-accent" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRetryTick((t) => t + 1);
            }}
            className="rounded-full border border-red-300 px-3 py-1 text-[11px] font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Tickets", value: totalCount, sub: "All recorded enquiries", icon: LifeBuoy },
          { label: "Open / New", value: openCount, sub: "Awaiting first response", icon: Clock },
          { label: "In Progress", value: inProgressCount, sub: "Contacted / active", icon: MessageSquare },
          { label: "Resolved", value: resolvedCount, sub: "Completed tickets", icon: CheckCircle2 },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-2xl border p-5 adm-card">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider adm-muted">{kpi.label}</p>
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ backgroundColor: "var(--adm-accent-soft)", color: "var(--adm-accent)" }}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-heading text-2xl font-bold">{kpi.value}</p>
              <p className="mt-1 text-xs adm-muted">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border p-4 adm-card">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 adm-muted" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search support tickets"
            value={query}
            onChange={(e) => {
              setPage(1);
              setQuery(e.target.value);
            }}
            placeholder="Search by customer, email, subject, or message..."
            className="h-9 w-full rounded-xl border pl-9 pr-3 text-xs"
          />
        </div>
        <select
          aria-label="Filter tickets by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-9 rounded-xl border px-3 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="NEW">Open / New</option>
          <option value="CONTACTED">In Progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border overflow-hidden adm-card">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 rounded-xl animate-pulse adm-surface-alt" />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <div className="p-10 text-center">
              <LifeBuoy className="mx-auto h-8 w-8 adm-muted" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold">No support tickets match</p>
              <p className="mt-1 text-xs adm-muted">New customer enquiries submitted via Contact or Demo forms appear here automatically.</p>
            </div>
          ) : (
            <div className="divide-y">
              {tickets.map((t) => {
                const isActive = selected?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTicket(t)}
                    className="w-full p-4 text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isActive ? "var(--adm-accent-soft)" : "transparent",
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{t.subject || "General Support Enquiry"}</p>
                        <p className="mt-0.5 truncate text-xs adm-muted">
                          {t.name} · {t.email}
                        </p>
                      </div>
                      <Badge variant={statusBadgeVariant(t.status)}>{statusLabel(t.status)}</Badge>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs adm-muted">{t.message}</p>
                    <p className="mt-2 text-[11px] adm-muted">
                      Source: {t.source} · {formatDateTime(t.createdAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t px-4 py-3 text-xs adm-border">
              <span className="adm-muted">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-full border px-3 py-1 font-semibold adm-btn-outline cursor-pointer disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-full border px-3 py-1 font-semibold adm-btn-outline cursor-pointer disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Ticket Detail Panel */}
        <div className="lg:col-span-5 rounded-2xl border p-5 adm-card h-fit space-y-4">
          {!selected ? (
            <p className="py-12 text-center text-xs adm-muted">Select a ticket to inspect details and update status.</p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 border-b pb-3 adm-border">
                <div className="min-w-0">
                  <p className="font-heading text-base font-bold">{selected.subject || "General Support Enquiry"}</p>
                  <p className="text-xs adm-muted">
                    {selected.name} · {selected.email}
                  </p>
                </div>
                <Badge variant={statusBadgeVariant(selected.status)}>{statusLabel(selected.status)}</Badge>
              </div>

              <div className="rounded-xl border p-3.5 text-xs leading-relaxed adm-surface-alt adm-border">
                {selected.message}
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="tk-status" className="block text-xs font-semibold mb-1">Ticket Status</label>
                  <select
                    id="tk-status"
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value)}
                    className="h-9 w-full rounded-xl border px-3 text-xs font-semibold"
                  >
                    <option value="NEW">Open / New</option>
                    <option value="CONTACTED">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="tk-notes" className="block text-xs font-semibold mb-1">Internal Agent Notes</label>
                  <textarea
                    id="tk-notes"
                    rows={4}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Add internal triage notes, follow-up date, or assigned agent..."
                    className="w-full rounded-xl border p-3 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t adm-border">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveTicketUpdate}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold cursor-pointer adm-btn-primary"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {saving ? "Saving..." : "Save Update"}
                  </button>
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || "Tillu Support"}`)}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold adm-btn-outline"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" /> Reply
                  </a>
                </div>

                {confirmDeleteId === selected.id ? (
                  <span className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => deleteTicket(selected.id)}
                      className="rounded-full bg-red-600 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-full border px-2.5 py-1.5 text-[11px] font-semibold adm-btn-outline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selected.id)}
                    aria-label="Delete ticket"
                    className="inline-flex h-9 items-center gap-1 rounded-full border border-red-200 px-3 text-xs font-semibold text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
