"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Download,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface EnquiryRow {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  source: string;
  status: string;
  internalNotes: string | null;
  createdAt: string;
}

export default function DashboardMessagesPage() {
  const [messages, setMessages] = useState<EnquiryRow[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "NEW" | "CONTACTED" | "RESOLVED">("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load(targetPage = page) {
    const params = new URLSearchParams({ page: String(targetPage), limit: "12" });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    const res = await fetch(`/api/contact?${params.toString()}`);
    if (!res.ok) return;
    const json = await res.json();
    setMessages(json.messages || []);
    setTotal(json.total ?? 0);
    setTotalPages(json.totalPages ?? 1);
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "12" });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    fetch(`/api/contact?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setMessages(json.messages || []);
        setTotal(json.total ?? 0);
        setTotalPages(json.totalPages ?? 1);
      });
    return () => {
      active = false;
    };
  }, [q, statusFilter, page]);

  async function updateEnquiry(id: string, payload: { status?: string; internalNotes?: string }) {
    setFeedback(null);
    const res = await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      const json = await res.json();
      setFeedback({ type: "success", text: "Enquiry updated in PostgreSQL." });
      if (selected?.id === id) setSelected(json.contactMessage);
      load();
    } else {
      setFeedback({ type: "error", text: "Unable to update enquiry." });
    }
  }

  async function deleteEnquiry(id: string) {
    const res = await fetch(`/api/contact?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback({ type: "success", text: "Enquiry permanently removed." });
      setConfirmDeleteId(null);
      if (selected?.id === id) setSelected(null);
      load();
    }
  }

  const csvExportHref = (() => {
    const params = new URLSearchParams({ format: "csv" });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    return `/api/contact?${params.toString()}`;
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Contact Enquiry Management
          </h1>
          <p className="text-sm text-[#5B5866]">
            Search, triage, annotate, export CSV, and resolve contact enquiries ({total} matching).
          </p>
        </div>
        <a
          href={csvExportHref}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#DFD6EE] bg-white px-5 py-2 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF]"
        >
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      {/* Filters */}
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
            placeholder="Search by sender name, email, subject, or message..."
            className="w-full rounded-xl border border-[#DFD6EE] pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["ALL", "NEW", "CONTACTED", "RESOLVED"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setPage(1);
                setStatusFilter(st);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? "bg-[#351064] text-white"
                  : "border border-[#DFD6EE] bg-[#F8F7FA] text-[#351064]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-emerald-300 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          {feedback.text}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="rounded-2xl border border-[#DFD6EE] bg-white p-6 shadow-md space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-lg font-bold text-[#20043E]">
                  {selected.name}
                </h2>
                <Badge>{selected.source}</Badge>
                <Badge
                  variant={
                    selected.status === "RESOLVED"
                      ? "green"
                      : selected.status === "CONTACTED"
                        ? "purple"
                        : "gray"
                  }
                >
                  {selected.status}
                </Badge>
              </div>
              <p className="text-xs text-[#5B5866]">
                {selected.email} · Received {formatDateTime(selected.createdAt)}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close detail view"
              onClick={() => setSelected(null)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFD6EE] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl bg-[#F8F7FA] p-4 text-sm text-[#20043E]">
            {selected.subject && <p className="font-bold mb-1">{selected.subject}</p>}
            <p className="whitespace-pre-line">{selected.message}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(["NEW", "CONTACTED", "RESOLVED"] as const).map((nextStatus) => (
              <button
                key={nextStatus}
                type="button"
                onClick={() => updateEnquiry(selected.id, { status: nextStatus })}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                  selected.status === nextStatus
                    ? "bg-[#351064] text-white"
                    : "border border-[#DFD6EE] bg-white text-[#351064] hover:bg-[#F5ECFF]"
                }`}
              >
                Mark as {nextStatus}
              </button>
            ))}
          </div>

          <div className="space-y-2 border-t border-[#EFEBF5] pt-3">
            <label htmlFor="enq-notes" className="block text-xs font-semibold">
              Internal Admin Notes
            </label>
            <textarea
              id="enq-notes"
              rows={2}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Add team follow-up notes..."
              className="w-full rounded-xl border border-[#DFD6EE] p-2.5 text-xs sm:text-sm"
            />
            <button
              type="button"
              onClick={() => updateEnquiry(selected.id, { internalNotes: notesDraft })}
              className="rounded-full bg-[#351064] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Save Notes
            </button>
          </div>
        </div>
      )}

      {/* Enquiries Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        {messages.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B5866]">
            No contact form inquiries match your search.
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="px-5 py-3.5">Sender</th>
                <th scope="col" className="px-4 py-3.5">Subject / Message</th>
                <th scope="col" className="px-4 py-3.5">Source</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Received</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {messages.map((msg) => (
                <tr key={msg.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#20043E]">{msg.name}</p>
                    <p className="text-xs text-[#5B5866]">{msg.email}</p>
                  </td>
                  <td className="px-4 py-3.5 max-w-sm">
                    {msg.subject && <p className="font-semibold text-[#351064]">{msg.subject}</p>}
                    <p className="text-xs text-[#3B3744] line-clamp-2">{msg.message}</p>
                    {msg.internalNotes && (
                      <p className="mt-1 text-[11px] font-medium text-[#54238A]">
                        Note: {msg.internalNotes}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge>{msg.source}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Status for ${msg.name}`}
                      value={msg.status}
                      onChange={(e) => updateEnquiry(msg.id, { status: e.target.value })}
                      className="rounded-lg border border-[#DFD6EE] bg-white px-2.5 py-1 text-xs font-semibold text-[#351064]"
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                    {formatDateTime(msg.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(msg);
                          setNotesDraft(msg.internalNotes || "");
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-2.5 py-1 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" /> Details
                      </button>
                      {confirmDeleteId === msg.id ? (
                        <button
                          type="button"
                          onClick={() => deleteEnquiry(msg.id)}
                          className="rounded-full bg-red-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete enquiry from ${msg.name}`}
                          onClick={() => setConfirmDeleteId(msg.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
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
