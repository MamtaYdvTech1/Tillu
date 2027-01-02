"use client";

import { useEffect, useState } from "react";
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
  const maxDaily = Math.max(1, ...daily.map((d) => Math.max(d.pageViews, d.visitors)));
  const maxEnquirySub = Math.max(
    1,
    ...daily.map((d) => Math.max(d.enquiries + d.subscribers, 1))
  );
  const maxPageViews = Math.max(1, ...(data?.charts.popularPages.map((p) => p.views) ?? [1]));
  const totalSourceCount = Math.max(
    1,
    data?.charts.trafficSources.reduce((acc, s) => acc + s.count, 0) ?? 1
  );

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
          <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#20043E]">
                  Website Traffic &amp; Daily Visitors
                </h2>
                <p className="text-xs text-[#5B5866]">
                  Hover over any bar to inspect daily page views, unique visitors, enquiries, and subscribers.
                </p>
              </div>
              {hoveredIdx !== null && daily[hoveredIdx] && (
                <div className="rounded-xl border border-[#DFD6EE] bg-[#F8F7FA] px-3 py-1.5 text-[11px] font-semibold text-[#20043E]">
                  {daily[hoveredIdx].date}: {daily[hoveredIdx].pageViews} views ·{" "}
                  {daily[hoveredIdx].visitors} visitors · {daily[hoveredIdx].enquiries} enquiries
                </div>
              )}
            </div>

            {daily.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-[#DFD6EE] p-10 text-center text-xs text-[#5B5866]">
                No traffic telemetry recorded for this date range yet. Public page visits will populate this chart automatically.
              </div>
            ) : (
              <div className="mt-6">
                <div className="flex h-48 items-end gap-1.5 overflow-x-auto pb-2">
                  {daily.map((d, idx) => {
                    const viewH = Math.max(8, Math.round((d.pageViews / maxDaily) * 160));
                    const visH = Math.max(4, Math.round((d.visitors / maxDaily) * 160));
                    return (
                      <div
                        key={d.date}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className="group flex min-w-[18px] flex-1 flex-col items-center justify-end gap-1 cursor-pointer"
                        title={`${d.date}: ${d.pageViews} views, ${d.visitors} visitors`}
                      >
                        <div className="flex w-full items-end justify-center gap-0.5">
                          <motion.div
                            initial={{ scaleY: 0.35 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.4, delay: Math.min(idx * 0.02, 0.35), ease: [0.22, 1, 0.36, 1] }}
                            style={{ height: `${viewH}px`, transformOrigin: "bottom" }}
                            className="w-2.5 rounded-t bg-gradient-to-t from-[#351064] to-[#7C3AED] transition-transform duration-150 group-hover:scale-x-110 group-hover:brightness-110"
                          />
                          <motion.div
                            initial={{ scaleY: 0.35 }}
                            animate={{ scaleY: 1 }}
                            transition={{ duration: 0.4, delay: Math.min(idx * 0.02 + 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
                            style={{ height: `${visH}px`, transformOrigin: "bottom" }}
                            className="w-2 rounded-t bg-gradient-to-t from-[#AA874B] to-[#F0DCA9] transition-transform duration-150 group-hover:scale-x-110"
                          />
                        </div>
                        <span className="text-[9px] text-[#5B5866]">
                          {d.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#5B5866]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#54238A]" /> Page Views
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#D8B978]" /> Unique Visitors
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Enquiries & Newsletter Growth + Popular Pages */}
          <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs lg:col-span-5">
            <h2 className="font-heading text-lg font-bold text-[#20043E]">
              Popular Website Pages &amp; Sources
            </h2>
            <p className="text-xs text-[#5B5866]">
              Top visited routes and referral sources in the selected window.
            </p>

            {data.charts.popularPages.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-[#DFD6EE] p-8 text-center text-xs text-[#5B5866]">
                No page breakdown recorded yet.
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {data.charts.popularPages.map((p) => {
                  const pct = Math.max(6, Math.round((p.views / maxPageViews) * 100));
                  return (
                    <div key={p.path}>
                      <div className="flex justify-between text-xs font-medium">
                        <span className="truncate font-mono text-[#20043E]">{p.path}</span>
                        <span className="shrink-0 font-bold text-[#54238A]">{p.views}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F3EAFF]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-[#54238A] to-[#D8B978]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {data.charts.trafficSources.length > 0 && (
              <div className="mt-6 border-t border-[#EFEBF5] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5B5866]">
                  Traffic Source Distribution
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {data.charts.trafficSources.map((s) => (
                    <span
                      key={s.source}
                      className="rounded-full border border-[#DFD6EE] bg-[#F8F7FA] px-3 py-1 text-[11px] font-semibold text-[#351064]"
                    >
                      {s.source}: {Math.round((s.count / totalSourceCount) * 100)}% ({s.count})
                    </span>
                  ))}
                </div>
              </div>
            )}

            {daily.length > 0 && (
              <div className="mt-5 border-t border-[#EFEBF5] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#5B5866]">
                  Enquiry &amp; Subscriber Activity
                </p>
                <div className="mt-2 flex h-12 items-end gap-1">
                  {daily.map((d) => {
                    const total = d.enquiries + d.subscribers;
                    const h = Math.max(4, Math.round((total / maxEnquirySub) * 44));
                    return (
                      <div
                        key={`lead-${d.date}`}
                        style={{ height: `${h}px` }}
                        title={`${d.date}: ${d.enquiries} enquiries, ${d.subscribers} subscribers`}
                        className="flex-1 rounded-t bg-[#351064]/80"
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
