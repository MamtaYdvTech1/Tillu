"use client";

import { useEffect, useState } from "react";
import { CreditCard, Clock, AlertTriangle, RotateCcw, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface FinanceSummary {
  revenueTotal: number;
  succeededCount: number;
  pendingTotal: number;
  pendingCount: number;
  failedTotal: number;
  failedCount: number;
  refundedTotal: number;
  refundedCount: number;
}

interface PaymentRow {
  id: string;
  amount: string;
  currency: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";
  provider: string;
  createdAt: string;
  user: { name: string; email: string };
  invoice: { invoiceNumber: string; status: string } | null;
}

interface InvoiceRow {
  id: string;
  invoiceNumber: string;
  amount: string;
  currency: string;
  status: string;
  issuedAt: string;
  subscription: {
    user: { name: string; email: string };
    plan: { name: string };
  } | null;
}

export default function DashboardFinancePage() {
  const [summary, setSummary] = useState<FinanceSummary | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (statusFilter) params.set("status", statusFilter);
    fetch(`/api/finance?${params.toString()}`)
      .then(async (r) => {
        const json = await r.json().catch(() => ({}));
        if (!active) return;
        if (!r.ok) {
          setError(json.error || "Unable to load transactions.");
          setLoading(false);
          return;
        }
        setError(null);
        setSummary(json.summary);
        setPayments(json.payments || []);
        setInvoices(json.invoices || []);
        setTotalPages(json.totalPages ?? 1);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("Network error while loading financial ledger.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [page, statusFilter, retryTick]);

  const exportUrl = `/api/finance?format=csv${statusFilter ? `&status=${statusFilter}` : ""}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Payments, Transactions &amp; Billing</h1>
          <p className="mt-1 text-sm text-[#5B5866]">
            Live financial ledger aggregated directly from PostgreSQL payments, subscriptions, and invoices.
          </p>
        </div>
        <a
          href={exportUrl}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-4 py-2 text-xs font-semibold"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV
        </a>
      </div>

      {summary && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Verified Revenue", value: formatCurrency(summary.revenueTotal, "GBP"), sub: `${summary.succeededCount} succeeded`, icon: CreditCard },
            { label: "Pending Payments", value: formatCurrency(summary.pendingTotal, "GBP"), sub: `${summary.pendingCount} pending`, icon: Clock },
            { label: "Failed Payments", value: formatCurrency(summary.failedTotal, "GBP"), sub: `${summary.failedCount} failed`, icon: AlertTriangle },
            { label: "Refunded", value: formatCurrency(summary.refundedTotal, "GBP"), sub: `${summary.refundedCount} refunded`, icon: RotateCcw },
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
                <p className="mt-3 font-heading text-2xl font-bold">{kpi.value}</p>
                <p className="mt-1 text-xs text-[#5B5866]">{kpi.sub}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E1F0] bg-white p-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#5B5866]">Transactions Ledger</span>
        <select
          aria-label="Filter payments by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="SUCCEEDED">Succeeded</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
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
        ) : payments.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5B5866]">
            No payment transactions recorded yet. Verified Stripe webhooks automatically populate this ledger.
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-[11px] uppercase tracking-wider">
                <th scope="col" className="px-5 py-3.5">Customer</th>
                <th scope="col" className="px-4 py-3.5">Amount</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Provider</th>
                <th scope="col" className="px-4 py-3.5">Invoice</th>
                <th scope="col" className="px-4 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{p.user.name}</p>
                    <p className="text-xs text-[#5B5866]">{p.user.email}</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{formatCurrency(p.amount, p.currency)}</td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        p.status === "SUCCEEDED"
                          ? "green"
                          : p.status === "PENDING"
                            ? "yellow"
                            : "red"
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 uppercase text-xs">{p.provider}</td>
                  <td className="px-4 py-3.5 font-mono text-xs">{p.invoice?.invoiceNumber || "—"}</td>
                  <td className="px-4 py-3.5 text-xs text-[#5B5866]">{formatDateTime(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#5B5866]">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-full border border-[#DFD6EE] px-4 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-full border border-[#DFD6EE] px-4 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Invoices Ledger */}
      <section className="rounded-2xl border overflow-hidden adm-card">
        <div className="flex items-center justify-between border-b px-5 py-4 adm-border">
          <span className="text-xs font-bold uppercase tracking-wider adm-muted">Invoices Ledger</span>
          <Badge variant="purple">{invoices.length} Issued</Badge>
        </div>
        {invoices.length === 0 ? (
          <div className="p-8 text-center text-xs adm-muted">
            No invoices issued yet. Stripe webhook billing events generate invoices automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider adm-border">
                  <th scope="col" className="px-5 py-3">Invoice #</th>
                  <th scope="col" className="px-4 py-3">Customer</th>
                  <th scope="col" className="px-4 py-3">Plan</th>
                  <th scope="col" className="px-4 py-3">Amount</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Issued</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-5 py-3 font-mono text-xs font-semibold">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3">{inv.subscription?.user.name || "—"}</td>
                    <td className="px-4 py-3">{inv.subscription?.plan.name || "—"}</td>
                    <td className="px-4 py-3 font-semibold">{formatCurrency(inv.amount, inv.currency)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={inv.status === "PAID" ? "green" : inv.status === "OPEN" ? "yellow" : "gray"}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs adm-muted">{formatDateTime(inv.issuedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
