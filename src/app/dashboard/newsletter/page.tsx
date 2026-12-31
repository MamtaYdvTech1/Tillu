"use client";

import { useEffect, useState } from "react";
import { Search, Download, Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface SubscriberRow {
  id: string;
  email: string;
  status: "ACTIVE" | "UNSUBSCRIBED";
  subscribedAt: string;
  unsubscribedAt: string | null;
}

export default function DashboardNewsletterPage() {
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "UNSUBSCRIBED">("ALL");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ activeCount: 0, unsubscribedCount: 0 });
  const [newEmail, setNewEmail] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load(targetPage = page) {
    const params = new URLSearchParams({ page: String(targetPage), limit: "15" });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    const res = await fetch(`/api/newsletter?${params.toString()}`);
    if (!res.ok) return;
    const json = await res.json();
    setSubscribers(json.subscribers || []);
    setTotalPages(json.totalPages ?? 1);
    if (json.stats) setStats(json.stats);
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "15" });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    fetch(`/api/newsletter?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setSubscribers(json.subscribers || []);
        setTotalPages(json.totalPages ?? 1);
        if (json.stats) setStats(json.stats);
      });
    return () => {
      active = false;
    };
  }, [q, statusFilter, page]);

  async function addSubscriber(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newEmail }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: json.error || "Invalid email." });
      return;
    }
    if (json.alreadySubscribed) {
      setFeedback({ type: "error", text: `${newEmail} is already actively subscribed.` });
      return;
    }
    setFeedback({ type: "success", text: `Subscribed ${json.subscriber.email}.` });
    setNewEmail("");
    load(1);
  }

  async function toggleStatus(sub: SubscriberRow) {
    const next = sub.status === "ACTIVE" ? "UNSUBSCRIBED" : "ACTIVE";
    const res = await fetch("/api/newsletter", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sub.id, status: next }),
    });
    if (res.ok) {
      setFeedback({ type: "success", text: `Updated ${sub.email} to ${next}.` });
      load();
    }
  }

  const csvHref = (() => {
    const params = new URLSearchParams({ format: "csv" });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    return `/api/newsletter?${params.toString()}`;
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Newsletter Management
          </h1>
          <p className="text-sm text-[#5B5866]">
            {stats.activeCount} active subscribers · {stats.unsubscribedCount} unsubscribed.
          </p>
        </div>
        <a
          href={csvHref}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#DFD6EE] bg-white px-5 py-2 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF]"
        >
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      {/* Add Subscriber + Search/Filter */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <form
          onSubmit={addSubscriber}
          className="flex items-center gap-2 rounded-2xl border border-[#E7E1F0] bg-white p-3.5 lg:col-span-5"
        >
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Add subscriber email..."
            className="flex-1 rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs sm:text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>

        <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#E7E1F0] bg-white p-3.5 lg:col-span-7">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              placeholder="Search subscribers by email..."
              className="w-full rounded-xl border border-[#DFD6EE] pl-9 pr-3 py-2 text-xs sm:text-sm"
            />
          </div>
          <div className="flex gap-2">
            {(["ALL", "ACTIVE", "UNSUBSCRIBED"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setPage(1);
                  setStatusFilter(st);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer ${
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

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        {subscribers.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B5866]">
            No subscribers match your filter.
          </div>
        ) : (
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="px-5 py-3.5">Email</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Subscribed</th>
                <th scope="col" className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {subscribers.map((sub) => (
                <tr key={sub.id}>
                  <td className="px-5 py-3.5 font-medium text-[#20043E]">{sub.email}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={sub.status === "ACTIVE" ? "green" : "gray"}>
                      {sub.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                    {formatDateTime(sub.subscribedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(sub)}
                      className="rounded-full border border-[#DFD6EE] px-3 py-1 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                    >
                      {sub.status === "ACTIVE" ? "Unsubscribe" : "Reactivate"}
                    </button>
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
