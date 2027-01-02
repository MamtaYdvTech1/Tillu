"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Layers, CheckCircle2, Clock, XCircle, Save, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface PricingPlan {
  id: string;
  slug: string;
  name: string;
  deploymentType: "HOSTED" | "SELF_MANAGED";
  priceAmount: string;
  currency: string;
  billingPeriod: string;
  isActive: boolean;
}

interface SubscriptionRow {
  id: string;
  status: "ACTIVE" | "INCOMPLETE" | "PAST_DUE" | "CANCELLED" | "EXPIRED" | "TRIALING";
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelledAt: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
  plan: {
    id: string;
    name: string;
    deploymentType: "HOSTED" | "SELF_MANAGED";
    priceAmount: string;
    currency: string;
    billingPeriod: string;
  };
}

function statusVariant(status: SubscriptionRow["status"]): "green" | "yellow" | "red" | "gray" {
  if (status === "ACTIVE" || status === "TRIALING") return "green";
  if (status === "INCOMPLETE" || status === "PAST_DUE") return "yellow";
  if (status === "CANCELLED" || status === "EXPIRED") return "red";
  return "gray";
}

export default function DashboardSubscriptionsPage() {
  const { data: session } = useSession();
  const isSuperAdmin = session?.user?.role === "SUPER_ADMIN";

  const [subscriptions, setSubscriptions] = useState<SubscriptionRow[]>([]);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [editingPrice, setEditingPrice] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [savingPlanId, setSavingPlanId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/billing/subscriptions?scope=admin").then(async (r) => ({
        ok: r.ok,
        data: await r.json().catch(() => ({})),
      })),
      fetch("/api/pricing").then(async (r) => ({
        ok: r.ok,
        data: await r.json().catch(() => ({})),
      })),
    ])
      .then(([subRes, planRes]) => {
        if (!active) return;
        if (!subRes.ok) {
          setError(subRes.data?.error || "Unable to load subscriptions.");
        } else {
          setError(null);
          setSubscriptions(subRes.data?.subscriptions || []);
        }
        const loadedPlans: PricingPlan[] = planRes.data?.plans || [];
        setPlans(loadedPlans);
        const prices: Record<string, string> = {};
        for (const p of loadedPlans) prices[p.id] = String(p.priceAmount);
        setEditingPrice(prices);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("Network error while loading subscriptions and plans.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [retryTick]);

  const filteredSubs = statusFilter
    ? subscriptions.filter((s) => s.status === statusFilter)
    : subscriptions;

  const activeCount = subscriptions.filter((s) => s.status === "ACTIVE" || s.status === "TRIALING").length;
  const pendingCount = subscriptions.filter((s) => s.status === "INCOMPLETE" || s.status === "PAST_DUE").length;
  const cancelledCount = subscriptions.filter((s) => s.status === "CANCELLED" || s.status === "EXPIRED").length;

  async function savePlanPrice(planId: string) {
    setNotice(null);
    setSavingPlanId(planId);
    const amount = Number(editingPrice[planId]);
    if (!Number.isFinite(amount) || amount < 0) {
      setSavingPlanId(null);
      setNotice("Please enter a valid non-negative price.");
      return;
    }
    const res = await fetch("/api/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: planId, priceAmount: amount }),
    });
    const json = await res.json().catch(() => ({}));
    setSavingPlanId(null);
    if (res.ok) {
      setNotice("Pricing plan updated in PostgreSQL and synced to /pricing.");
      setRetryTick((t) => t + 1);
    } else {
      setNotice(json.error || "Unable to update pricing plan.");
    }
  }

  async function cancelSubscription(subscriptionId: string) {
    setConfirmCancelId(null);
    setCancellingId(subscriptionId);
    setNotice(null);
    const res = await fetch("/api/billing/subscriptions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subscriptionId, action: "CANCEL" }),
    });
    const json = await res.json().catch(() => ({}));
    setCancellingId(null);
    if (res.ok) {
      setNotice("Subscription cancelled and audit log recorded.");
      setRetryTick((t) => t + 1);
    } else {
      setNotice(json.error || "Unable to cancel subscription.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Subscriptions &amp; Pricing Plans</h1>
          <p className="mt-1 text-sm adm-muted">
            Monitor customer subscriptions and manage live Hosted by Tillu and Self Managed pricing tiers in PostgreSQL.
          </p>
        </div>
        <Badge variant="yellow">{plans.length} Plans Configured</Badge>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold adm-card"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 adm-accent" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700"
        >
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

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Subscriptions", value: subscriptions.length, sub: "All recorded plans", icon: Layers },
          { label: "Active / Trialing", value: activeCount, sub: "Currently active", icon: CheckCircle2 },
          { label: "Pending / Past Due", value: pendingCount, sub: "Awaiting confirmation", icon: Clock },
          { label: "Cancelled / Expired", value: cancelledCount, sub: "Historical records", icon: XCircle },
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

      {/* Customer Subscriptions Table */}
      <section className="rounded-2xl border overflow-hidden adm-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 adm-border">
          <h2 className="text-xs font-bold uppercase tracking-wider adm-muted">Customer Subscriptions</h2>
          <select
            aria-label="Filter subscriptions by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-xl border px-3 text-xs font-medium"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="TRIALING">Trialing</option>
            <option value="INCOMPLETE">Incomplete</option>
            <option value="PAST_DUE">Past Due</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>

        {loading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-xl animate-pulse adm-surface-alt" />
            ))}
          </div>
        ) : filteredSubs.length === 0 ? (
          <div className="p-10 text-center">
            <Layers className="mx-auto h-8 w-8 adm-muted" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold">No subscriptions found</p>
            <p className="mt-1 text-xs adm-muted">
              Customer subscriptions created through Stripe Checkout will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b uppercase tracking-wider adm-border">
                  <th className="px-4 py-3 font-semibold">Subscriber</th>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Deployment</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredSubs.map((sub) => (
                  <tr key={sub.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{sub.user.name}</p>
                      <p className="text-[11px] adm-muted">{sub.user.email}</p>
                    </td>
                    <td className="px-4 py-3 font-medium">{sub.plan.name}</td>
                    <td className="px-4 py-3">
                      <Badge variant="purple">
                        {sub.plan.deploymentType === "HOSTED" ? "Hosted" : "Self Managed"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(Number(sub.plan.priceAmount), sub.plan.currency)}
                      <span className="font-normal adm-muted">/{sub.plan.billingPeriod}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(sub.status)}>{sub.status}</Badge>
                    </td>
                    <td className="px-4 py-3 adm-muted">{formatDateTime(sub.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      {sub.status !== "CANCELLED" && sub.status !== "EXPIRED" ? (
                        confirmCancelId === sub.id ? (
                          <span className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={cancellingId === sub.id}
                              onClick={() => cancelSubscription(sub.id)}
                              className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white cursor-pointer"
                            >
                              {cancellingId === sub.id ? "Cancelling..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="rounded-full border px-2.5 py-1 text-[11px] font-semibold cursor-pointer adm-btn-outline"
                            >
                              Keep
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(sub.id)}
                            className="rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer adm-btn-outline"
                          >
                            Cancel
                          </button>
                        )
                      ) : (
                        <span className="text-[11px] adm-muted">Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Configurable Pricing Plans */}
      <section className="rounded-2xl border p-5 adm-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-lg font-bold">Pricing Plans Catalog</h2>
            <p className="text-xs adm-muted">
              Live pricing tiers displayed on the public <code>/pricing</code> page.{" "}
              {isSuperAdmin ? "Super Admin can edit prices directly." : "Read-only for Admin (Super Admin required to modify pricing)."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="rounded-2xl border p-4 space-y-3 adm-card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm">{plan.name}</p>
                  <p className="text-[11px] adm-muted">
                    {plan.deploymentType === "HOSTED" ? "Hosted by Tillu" : "Self Managed"} · {plan.billingPeriod}
                  </p>
                </div>
                <Badge variant={plan.isActive ? "green" : "gray"}>
                  {plan.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="font-heading text-xl font-bold adm-accent">
                {formatCurrency(Number(plan.priceAmount), plan.currency)}
              </p>
              {isSuperAdmin && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    aria-label={`Price for ${plan.name}`}
                    value={editingPrice[plan.id] ?? plan.priceAmount}
                    onChange={(e) =>
                      setEditingPrice((prev) => ({ ...prev, [plan.id]: e.target.value }))
                    }
                    className="h-9 w-full rounded-xl border px-3 text-xs"
                  />
                  <button
                    type="button"
                    disabled={savingPlanId === plan.id}
                    onClick={() => savePlanPrice(plan.id)}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold cursor-pointer adm-btn-primary"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {savingPlanId === plan.id ? "Saving..." : "Save"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
