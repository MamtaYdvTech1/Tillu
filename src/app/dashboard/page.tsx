import Link from "next/link";
import { PaymentStatus } from "@prisma/client";
import {
  CalendarDays,
  Users,
  Ticket,
  BarChart3,
  Store,
  CreditCard,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { DashboardOverviewClient } from "@/components/dashboard/DashboardOverviewClient";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const now = new Date();

  const [
    totalEvents,
    upcomingEventsCount,
    totalRegistrations,
    totalAttendees,
    totalPollVotes,
    totalBoothVisits,
    revenueAgg,
    events,
    recentLogs,
    demoCount,
  ] = await Promise.all([
    prisma.event.count({ where: { deletedAt: null } }),
    prisma.event.count({
      where: { deletedAt: null, endDate: { gte: now } },
    }),
    prisma.eventRegistration.count(),
    prisma.user.count({ where: { deletedAt: null } }),
    prisma.pollVote.count(),
    prisma.boothVisit.count(),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: PaymentStatus.SUCCEEDED },
    }),
    prisma.event.findMany({
      where: { deletedAt: null },
      orderBy: { startDate: "asc" },
      include: {
        _count: {
          select: {
            registrations: true,
            sessions: true,
            exhibitors: true,
            polls: true,
          },
        },
      },
      take: 6,
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
      take: 8,
    }),
    prisma.demoRequest.count({ where: { status: "NEW" } }),
  ]);

  const verifiedRevenue = Number(revenueAgg._sum.amount ?? 0);

  const kpis = [
    {
      label: "Total Events",
      value: totalEvents,
      sub: `${upcomingEventsCount} upcoming / active`,
      icon: CalendarDays,
    },
    {
      label: "Total Registrations",
      value: totalRegistrations,
      sub: `${totalAttendees} platform accounts`,
      icon: Ticket,
    },
    {
      label: "Event Engagement",
      value: totalPollVotes + totalBoothVisits,
      sub: `${totalPollVotes} poll votes · ${totalBoothVisits} booth visits`,
      icon: BarChart3,
    },
    {
      label: "Verified Revenue",
      value: formatCurrency(verifiedRevenue, "GBP"),
      sub: verifiedRevenue > 0 ? "Confirmed via Stripe" : "Stripe checkout ready",
      icon: CreditCard,
    },
  ];

  const maxRegs = Math.max(
    1,
    ...events.map((e) => e._count.registrations)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#20043E]">
            Platform Overview
          </h1>
          <p className="mt-1 text-sm text-[#5B5866]">
            Live metrics queried directly from PostgreSQL across events, registrations, engagement, and billing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/events"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#20043E]"
          >
            Manage Events <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard/reports"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-5 py-2.5 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF]"
          >
            Export Reports
          </Link>
        </div>
      </div>

      {/* Live Website Traffic, Leads, Content & Range-Filtered Charts */}
      <DashboardOverviewClient />

      {/* Event Engagement KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="group relative overflow-hidden rounded-2xl border border-[#E7E1F0] bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#351064] via-[#8060C9] to-[#D8B978] opacity-55 transition-opacity group-hover:opacity-100"
              />
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">
                  {kpi.label}
                </p>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5ECFF] text-[#351064] transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-heading text-2xl sm:text-3xl font-bold text-[#20043E]">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-[#5B5866]">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Registration Analytics Chart + Quick Queues */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#20043E]">
                Registrations by Event
              </h2>
              <p className="text-xs text-[#5B5866]">
                Real-time capacity utilization across active and scheduled events
              </p>
            </div>
            <Link
              href="/dashboard/registrations"
              className="text-xs font-semibold text-[#351064] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {events.length === 0 ? (
              <p className="text-sm text-[#5B5866]">No events created yet.</p>
            ) : (
              events.map((ev) => {
                const pct = Math.round(
                  (ev._count.registrations / maxRegs) * 100
                );
                return (
                  <div key={ev.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#20043E] truncate">
                        {ev.title}
                      </span>
                      <span className="shrink-0 text-[#5B5866]">
                        {ev._count.registrations} / {ev.capacity}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2ECF9]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#351064] to-[#7C3AED]"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#20043E]">
              Action Queues
            </h2>
            <div className="mt-4 space-y-3">
              <Link
                href="/dashboard/demo-requests"
                className="group flex items-center justify-between rounded-xl border border-[#EFEBF5] p-3.5 transition-all hover:bg-[#F8F7FA]"
              >
                <div className="flex items-center gap-3">
                  <Users className="h-4 w-4 text-[#351064] transition-transform group-hover:scale-110" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#20043E]">
                    New Demo Requests
                  </span>
                </div>
                <Badge variant={demoCount > 0 ? "yellow" : "gray"}>
                  {demoCount} pending
                </Badge>
              </Link>
              <Link
                href="/dashboard/exhibitors"
                className="group flex items-center justify-between rounded-xl border border-[#EFEBF5] p-3.5 transition-all hover:bg-[#F8F7FA]"
              >
                <div className="flex items-center gap-3">
                  <Store className="h-4 w-4 text-[#351064] transition-transform group-hover:scale-110" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#20043E]">
                    Exhibitor Approvals &amp; Booths
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#5B5866] transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/dashboard/polls"
                className="group flex items-center justify-between rounded-xl border border-[#EFEBF5] p-3.5 transition-all hover:bg-[#F8F7FA]"
              >
                <div className="flex items-center gap-3">
                  <BarChart3 className="h-4 w-4 text-[#351064] transition-transform group-hover:scale-110" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#20043E]">
                    Live Audience Polls
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#5B5866] transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Audit Activity */}
      <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-[#20043E]">
            Recent Platform Activity
          </h2>
          <Link
            href="/dashboard/audit-logs"
            className="text-xs font-semibold text-[#351064] hover:underline"
          >
            Full Audit Log
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="py-3 pr-4">Action</th>
                <th scope="col" className="py-3 pr-4">Entity</th>
                <th scope="col" className="py-3 pr-4">Actor</th>
                <th scope="col" className="py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {recentLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 pr-4 font-semibold text-[#351064]">
                    {log.action}
                  </td>
                  <td className="py-3 pr-4 text-[#5B5866]">{log.entityType}</td>
                  <td className="py-3 pr-4 text-[#20043E]">
                    {log.user?.email || "Public / System"}
                  </td>
                  <td className="py-3 text-[#5B5866]">
                    {formatDateTime(log.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
