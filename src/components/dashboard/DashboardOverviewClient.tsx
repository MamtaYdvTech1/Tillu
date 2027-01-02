"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Eye,
  Mail,
  Newspaper,
  FileText,
  CalendarDays,
  Layers,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

type RangeOption = "today" | "7d" | "30d" | "90d" | "custom";

interface KpiMetric {
  value: number;
  delta: number | null;
}

interface AnalyticsPayload {
  range: string;
  kpis: {
    totalVisitors: KpiMetric;
    totalPageViews: KpiMetric;
    totalContactEnquiries: KpiMetric;
    totalNewsletterSubscribers: KpiMetric;
    totalBlogPosts: KpiMetric;
    publishedEvents: KpiMetric;
    activeServices: KpiMetric;
    pendingEnquiries: KpiMetric;
  };
  charts: {
    dailySeries: Array<{
      date: string;
      pageViews: number;
      visitors: number;
      enquiries: number;
      subscribers: number;
    }>;
    monthlySeries: Array<{ month: string; pageViews: number; visitors: number }>;
    popularPages: Array<{ path: string; views: number }>;
    trafficSources: Array<{ source: string; count: number }>;
  };
}

export function DashboardOverviewClient() {
  const [range, setRange] = useState<RangeOption>("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ range });
    if (range === "custom" && customFrom) params.set("from", customFrom);
    if (range === "custom" && customTo) params.set("to", customTo);

    fetch(`/api/analytics?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Unable to load live analytics.");
        return res.json();
      })
      .then((json) => {
        if (!active) return;
        setData(json);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Analytics fetch failed.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [range, customFrom, customTo, refreshTick]);

  const kpiCards = data
    ? [
        { label: "Total Website Visitors", icon: Users, metric: data.kpis.totalVisitors },
        { label: "Total Page Views", icon: Eye, metric: data.kpis.totalPageViews },
        { label: "Total Contact Enquiries", icon: Mail, metric: data.kpis.totalContactEnquiries },
        {
          label: "Newsletter Subscribers",
          icon: Newspaper,
          metric: data.kpis.totalNewsletterSubscribers,
        },
        { label: "Total Blog Posts", icon: FileText, metric: data.kpis.totalBlogPosts },
        { label: "Published Events", icon: CalendarDays, metric: data.kpis.publishedEvents },
        { label: "Active Services", icon: Layers, metric: data.kpis.activeServices },
        { label: "Pending Enquiries", icon: Clock, metric: data.kpis.pendingEnquiries },
      ]
    : [];

  const daily = data?.charts.dailySeries ?? [];
  const rawMaxDaily = Math.max(1, ...daily.map((d) => Math.max(d.pageViews, d.visitors)));
  const niceStep = rawMaxDaily <= 5 ? 1 : rawMaxDaily <= 20 ? 5 : rawMaxDaily <= 50 ? 10 : Math.ceil(rawMaxDaily / 4 / 10) * 10;
  const chartMax = Math.max(niceStep * 4, Math.ceil(rawMaxDaily / niceStep) * niceStep);
  const yTicks = [0, 1, 2, 3, 4].map((i) => Math.round((chartMax / 4) * i));

  const sumViews = daily.reduce((a, d) => a + d.pageViews, 0);
  const sumVisitors = daily.reduce((a, d) => a + d.visitors, 0);
  const sumEnquiries = daily.reduce((a, d) => a + d.enquiries, 0);
  const sumSubscribers = daily.reduce((a, d) => a + d.subscribers, 0);

  const maxPageViews = Math.max(1, ...(data?.charts.popularPages.map((p) => p.views) ?? [1]));
  const totalPopularViews = Math.max(
    1,
    data?.charts.popularPages.reduce((acc, p) => acc + p.views, 0) ?? 1
  );
  const totalSourceCount = Math.max(
    1,
    data?.charts.trafficSources.reduce((acc, s) => acc + s.count, 0) ?? 1
  );
  const SOURCE_COLORS = ["#bba6ef", "#d8b978", "#8060c9", "#6ee7b7", "#f0dca9", "#aa874b"];

  return (
    <div className="space-y-6">
      {/* Range Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E1F0] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#351064]">
            Live Analytics Filter
          </p>
          <p className="text-xs text-[#5B5866]">
            Queried directly from PostgreSQL across PageView telemetry, enquiries, subscribers, CMS, and events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ["today", "Today"],
              ["7d", "Last 7 Days"],
              ["30d", "Last 30 Days"],
              ["90d", "Last 90 Days"],
              ["custom", "Custom"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setLoading(true);
                setRange(id);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                range === id
                  ? "bg-[#351064] text-white"
                  : "border border-[#DFD6EE] bg-[#F8F7FA] text-[#351064] hover:bg-[#F5ECFF]"
              }`}
            >
              {label}
            </button>
          ))}
          {range === "custom" && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Custom start date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="rounded-lg border border-[#DFD6EE] px-2.5 py-1 text-xs"
              />
              <input
                type="date"
                aria-label="Custom end date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="rounded-lg border border-[#DFD6EE] px-2.5 py-1 text-xs"
              />
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRefreshTick((t) => t + 1);
            }}
            aria-label="Refresh analytics"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DFD6EE] bg-white text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && !data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-[#E7E1F0] bg-white p-5"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-xs font-medium text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            className="rounded-full bg-red-700 px-3 py-1 text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 8 Enterprise KPI Cards */}
      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card, idx) => {
            const Icon = card.icon;
            const delta = card.metric.delta;
            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0.9, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.035, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className="group relative overflow-hidden rounded-2xl border border-[#E7E1F0] bg-white p-5 shadow-xs transition-all hover:shadow-md"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#54238A] via-[#C9A7FF] to-[#D8B978] opacity-65 transition-opacity group-hover:opacity-100"
                />
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">
                    {card.label}
                  </p>
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5ECFF] text-[#351064] transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <p className="font-heading text-3xl font-bold text-[#20043E]">
                    {card.metric.value.toLocaleString()}
                  </p>
                  {delta !== null && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        delta >= 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {delta >= 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {delta >= 0 ? `+${delta}%` : `${delta}%`}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Interactive Analytics Charts */}
      {data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Daily Website Traffic & Visitor Trends */}
          <section className="flex flex-col rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#20043E]">
                  Website Traffic &amp; Daily Visitors
                </h2>
                <p className="text-xs text-[#5B5866]">
                  Live PostgreSQL telemetry across page views, unique visitors, enquiries, and subscribers.
                </p>
              </div>
              {hoveredIdx !== null && daily[hoveredIdx] && (
                <div className="rounded-xl border border-[#DFD6EE] bg-[#F8F7FA] px-3 py-1.5 text-[11px] font-semibold text-[#20043E] shadow-xs">
                  {daily[hoveredIdx].date}:{" "}
                  <span className="adm-accent">{daily[hoveredIdx].pageViews} views</span> ·{" "}
                  <span className="adm-gold">{daily[hoveredIdx].visitors} visitors</span> ·{" "}
                  {daily[hoveredIdx].enquiries} enquiries
                </div>
              )}
            </div>

            {/* Summary Metrics Strip */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: "Total Views", val: sumViews, dot: "#8060c9" },
                { label: "Unique Visitors", val: sumVisitors, dot: "#d8b978" },
                { label: "Enquiries", val: sumEnquiries, dot: "#bba6ef" },
                { label: "Subscribers", val: sumSubscribers, dot: "#6ee7b7" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border px-3 py-2.5 adm-surface-alt adm-border"
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider adm-muted">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.dot }} />
                    {m.label}
                  </div>
                  <p className="mt-1 font-heading text-lg font-bold">{m.val.toLocaleString()}</p>
                </div>
              ))}
            </div>

            {daily.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-[#DFD6EE] p-10 text-center text-xs text-[#5B5866]">
                No traffic telemetry recorded for this date range yet. Public page visits will populate this chart automatically.
              </div>
            ) : (
              <div className="mt-6 flex-1 flex flex-col justify-between">
                {/* Full-Width Axis & Gridline Chart */}
                <div className="relative flex gap-3">
                  {/* Y-Axis Scale */}
                  <div className="flex h-56 shrink-0 flex-col justify-between pb-6 text-right text-[10px] font-medium tabular-nums adm-muted">
                    {[...yTicks].reverse().map((tick) => (
                      <span key={tick}>{tick}</span>
                    ))}
                  </div>

                  {/* Plot Area */}
                  <div className="relative flex-1 overflow-x-auto pb-1">
                    <div className="relative h-56 min-w-full">
                      {/* Horizontal Dashed Gridlines */}
                      <div className="pointer-events-none absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
                        {yTicks.map((tick) => (
                          <div
                            key={`grid-${tick}`}
                            className="w-full border-t border-dashed"
                            style={{ borderColor: "var(--adm-border)" }}
                          />
                        ))}
                      </div>

                      {/* Solid Baseline */}
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-6 h-px"
                        style={{ backgroundColor: "var(--adm-border)" }}
                      />

                      {/* Bars Row */}
                      <div className="absolute inset-0 flex items-end justify-around gap-3 px-2 pb-6">
                        {daily.map((d, idx) => {
                          const viewPct = Math.max(4, (d.pageViews / chartMax) * 100);
                          const visPct = Math.max(3, (d.visitors / chartMax) * 100);
                          const isFew = daily.length <= 4;
                          return (
                            <div
                              key={d.date}
                              onMouseEnter={() => setHoveredIdx(idx)}
                              onMouseLeave={() => setHoveredIdx(null)}
                              className="group relative flex h-full min-w-[44px] flex-1 max-w-[140px] flex-col items-center justify-end cursor-pointer"
                              title={`${d.date}: ${d.pageViews} views, ${d.visitors} visitors, ${d.enquiries} enquiries, ${d.subscribers} subscribers`}
                            >
                              {/* Hover Highlight Backdrop */}
                              <div
                                className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                                style={{ backgroundColor: "var(--adm-hover-row)" }}
                              />

                              <div className="relative z-10 flex h-full w-full items-end justify-center gap-3">
                                {/* Page Views Bar */}
                                <div className="flex h-full flex-col items-center justify-end">
                                  <span className="mb-1 text-[10px] font-bold tabular-nums adm-text">
                                    {d.pageViews}
                                  </span>
                                  <motion.div
                                    initial={{ scaleY: 0 }}
                                    animate={{ scaleY: 1 }}
                                    transition={{ duration: 0.45, delay: Math.min(idx * 0.03, 0.35), ease: [0.22, 1, 0.36, 1] }}
                                    style={{
                                      height: `${viewPct}%`,
                                      transformOrigin: "bottom",
                                      background: "linear-gradient(180deg, #bba6ef 0%, #6d3ec2 52%, #351064 100%)",
                                    }}
                                    className={`${isFew ? "w-10 sm:w-12" : "w-3.5"} rounded-t-lg shadow-sm transition-all duration-150 group-hover:brightness-110`}
                                  />
                                </div>

                                {/* Unique Visitors Bar */}
                                <div className="flex h-full flex-col items-center justify-end">
                                  <span className="mb-1 text-[10px] font-bold tabular-nums adm-gold">
                                    {d.visitors}
                                  </span>
                                  <motion.div
                                    initial={{ scaleY: 0 }}
                                    animate={{ scaleY: 1 }}
                                    transition={{ duration: 0.45, delay: Math.min(idx * 0.03 + 0.08, 0.4), ease: [0.22, 1, 0.36, 1] }}
                                    style={{
                                      height: `${visPct}%`,
                                      transformOrigin: "bottom",
                                      background: "linear-gradient(180deg, #f0dca9 0%, #d8b978 55%, #aa874b 100%)",
                                    }}
                                    className={`${isFew ? "w-10 sm:w-12" : "w-3.5"} rounded-t-lg shadow-sm transition-all duration-150 group-hover:brightness-110`}
                                  />
                                </div>
                              </div>

                              {/* X-Axis Date Label */}
                              <span className="absolute -bottom-5 text-[10px] font-semibold tabular-nums adm-muted whitespace-nowrap">
                                {isFew ? d.date : d.date.slice(5)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Legend & Caption */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-[11px] adm-border adm-muted">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className="h-2.5 w-2.5 rounded-xs"
                        style={{ background: "linear-gradient(180deg, #bba6ef, #54238a)" }}
                      />
                      Page Views
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className="h-2.5 w-2.5 rounded-xs"
                        style={{ background: "linear-gradient(180deg, #f0dca9, #aa874b)" }}
                      />
                      Unique Visitors
                    </span>
                  </div>
                  {daily.length === 1 && (
                    <span className="text-[10px] adm-muted">
                      1 day recorded — bars expand automatically as traffic grows
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Popular Pages + Traffic Source Donut + Activity Breakdown */}
          <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs lg:col-span-5 flex flex-col justify-between gap-5">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#20043E]">
                Popular Website Pages &amp; Sources
              </h2>
              <p className="text-xs text-[#5B5866]">
                Top visited routes and referral distribution in the selected window.
              </p>

              {data.charts.popularPages.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-[#DFD6EE] p-8 text-center text-xs text-[#5B5866]">
                  No page breakdown recorded yet.
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {data.charts.popularPages.map((p, idx) => {
                    const pct = Math.max(8, Math.round((p.views / maxPageViews) * 100));
                    const share = Math.round((p.views / totalPopularViews) * 100);
                    return (
                      <div key={p.path}>
                        <div className="flex items-center justify-between gap-2 text-xs font-medium">
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-[9px] font-bold"
                              style={{ backgroundColor: "var(--adm-accent-soft)", color: "var(--adm-accent)" }}
                            >
                              {idx + 1}
                            </span>
                            <span className="truncate font-mono adm-text">{p.path}</span>
                          </span>
                          <span className="shrink-0 flex items-center gap-1.5 tabular-nums">
                            <span className="text-[10px] adm-muted">{share}%</span>
                            <span className="font-bold adm-gold">{p.views}</span>
                          </span>
                        </div>
                        <div
                          className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
                          style={{ backgroundColor: "var(--adm-accent-soft)" }}
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.55, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full"
                            style={{ background: "linear-gradient(90deg, #8060c9 0%, #bba6ef 52%, #d8b978 100%)" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Traffic Source Distribution SVG Donut Chart */}
            {data.charts.trafficSources.length > 0 && (
              <div className="border-t pt-4 adm-border">
                <p className="text-xs font-bold uppercase tracking-wider adm-muted">
                  Traffic Source Distribution
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-5">
                  <div className="relative h-28 w-28 shrink-0">
                    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label="Traffic source distribution donut chart">
                      <circle
                        cx="60"
                        cy="60"
                        r="44"
                        fill="none"
                        stroke="var(--adm-accent-soft)"
                        strokeWidth="16"
                      />
                      {(() => {
                        const r = 44;
                        const circ = 2 * Math.PI * r;
                        return data.charts.trafficSources.reduce<{ offset: number; els: ReactNode[] }>(
                          (acc, s, i) => {
                            const frac = s.count / totalSourceCount;
                            const len = Math.max(0, frac * circ);
                            const color = SOURCE_COLORS[i % SOURCE_COLORS.length];
                            acc.els.push(
                              <circle
                                key={s.source}
                                cx="60"
                                cy="60"
                                r={r}
                                fill="none"
                                stroke={color}
                                strokeWidth="16"
                                strokeLinecap={data.charts.trafficSources.length === 1 ? "butt" : "round"}
                                strokeDasharray={`${len} ${circ - len}`}
                                strokeDashoffset={-acc.offset}
                              />
                            );
                            acc.offset += len;
                            return acc;
                          },
                          { offset: 0, els: [] }
                        ).els;
                      })()}
                    </svg>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-heading text-xl font-bold leading-none tabular-nums">
                        {totalSourceCount}
                      </span>
                      <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider adm-muted">
                        Visits
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    {data.charts.trafficSources.map((s, i) => {
                      const pct = Math.round((s.count / totalSourceCount) * 100);
                      const color = SOURCE_COLORS[i % SOURCE_COLORS.length];
                      return (
                        <div key={s.source} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-2 font-semibold truncate">
                              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                              {s.source}
                            </span>
                            <span className="shrink-0 font-bold tabular-nums">
                              {pct}% <span className="font-normal adm-muted">({s.count})</span>
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--adm-accent-soft)" }}>
                            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Enquiry & Subscriber Activity Diagram */}
            <div className="border-t pt-4 adm-border">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider adm-muted">
                  Enquiry &amp; Subscriber Activity
                </p>
                <span className="text-[11px] font-semibold tabular-nums adm-gold">
                  {sumEnquiries + sumSubscribers} total
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {[
                  {
                    label: "Contact Enquiries",
                    value: sumEnquiries,
                    color: "linear-gradient(90deg, #54238a, #bba6ef)",
                  },
                  {
                    label: "Newsletter Subscribers",
                    value: sumSubscribers,
                    color: "linear-gradient(90deg, #aa874b, #f0dca9)",
                  },
                ].map((row) => {
                  const maxLead = Math.max(1, sumEnquiries, sumSubscribers);
                  const w = row.value === 0 ? 0 : Math.max(10, Math.round((row.value / maxLead) * 100));
                  return (
                    <div key={row.label}>
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="adm-muted">{row.label}</span>
                        <span className="font-bold tabular-nums">{row.value}</span>
                      </div>
                      <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--adm-accent-soft)" }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${w}%` }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full"
                          style={{ background: row.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
