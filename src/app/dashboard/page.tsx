import Link from "next/link";
import { PaymentStatus, RoleName } from "@prisma/client";
import {
  CalendarDays,
  Users,
  Ticket,
  BarChart3,
  Store,
  CreditCard,
  ArrowRight,
  UserCog,
  ShieldAlert,
  UserX,
  Activity,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/lib/auth";
import { isAdminRole, isSuperAdmin } from "@/lib/auth/permissions";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { DashboardOverviewClient } from "@/components/dashboard/DashboardOverviewClient";

export const dynamic = "force-dynamic";

function getDashboardWindows() {
  const now = new Date();
  return { now, since7d: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
}

export default async function DashboardOverviewPage() {
  const session = await auth();
  const role = session?.user?.role;
  const userId = session?.user?.id || "";
  const superAdmin = isSuperAdmin(role);
  const admin = isAdminRole(role);
  const { now, since7d } = getDashboardWindows();

  const eventScopeWhere = admin
    ? { deletedAt: null }
    : { deletedAt: null, organizerId: userId };

  const [
    totalEvents,
    publishedEventsCount,
    completedEventsCount,
    upcomingEventsCount,
    totalRegistrations,
    totalPollVotes,
    totalBoothVisits,
    events,
    demoCount,
    pendingExhibitors,
  ] = await Promise.all([
    prisma.event.count({ where: eventScopeWhere }),
    prisma.event.count({
      where: { ...eventScopeWhere, status: { in: ["PUBLISHED", "REGISTRATION_OPEN", "LIVE"] } },
    }),
    prisma.event.count({ where: { ...eventScopeWhere, status: "COMPLETED" } }),
    prisma.event.count({ where: { ...eventScopeWhere, endDate: { gte: now } } }),
    prisma.eventRegistration.count({
      where: admin ? undefined : { event: { organizerId: userId } },
    }),
    prisma.pollVote.count({
      where: admin ? undefined : { poll: { event: { organizerId: userId } } },
    }),
    prisma.boothVisit.count({
      where: admin ? undefined : { exhibitor: { event: { organizerId: userId } } },
    }),
    prisma.event.findMany({
      where: eventScopeWhere,
      orderBy: { startDate: "asc" },
      include: {
        _count: {
          select: { registrations: true, sessions: true, exhibitors: true, polls: true },
        },
      },
      take: 6,
    }),
    admin ? prisma.demoRequest.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    prisma.exhibitor.count({
      where: {
        deletedAt: null,
        status: "PENDING",
        ...(admin ? {} : { event: { organizerId: userId } }),
      },
    }),
  ]);

  let totalUsers = 0;
  let activeUsers = 0;
  let suspendedUsers = 0;
  let adminCount = 0;
  let exhibitorCount = 0;
  let attendeeCount = 0;
  let verifiedRevenue = 0;
  let pendingPayments = 0;
  let failedPayments = 0;
  let totalTransactions = 0;
  let failedLogins7d = 0;
  let recentLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    createdAt: Date;
    user: { email: string } | null;
  }> = [];

  if (admin) {
    const [
      uTotal,
      uActive,
      uSuspended,
      aCount,
      exCount,
      atCount,
      revAgg,
      pendPay,
      failPay,
      txCount,
    ] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: null, isActive: true } }),
      prisma.user.count({ where: { deletedAt: null, isActive: false } }),
      prisma.user.count({
        where: { deletedAt: null, role: { name: { in: [RoleName.SUPER_ADMIN, RoleName.ADMIN] } } },
      }),
      prisma.exhibitor.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { deletedAt: null, role: { name: RoleName.ATTENDEE } } }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { status: PaymentStatus.SUCCEEDED },
      }),
      prisma.payment.count({ where: { status: PaymentStatus.PENDING } }),
      prisma.payment.count({ where: { status: PaymentStatus.FAILED } }),
      prisma.payment.count(),
    ]);

    totalUsers = uTotal;
    activeUsers = uActive;
    suspendedUsers = uSuspended;
    adminCount = aCount;
    exhibitorCount = exCount;
    attendeeCount = atCount;
    verifiedRevenue = Number(revAgg._sum.amount ?? 0);
    pendingPayments = pendPay;
    failedPayments = failPay;
    totalTransactions = txCount;
  }

  if (superAdmin) {
    const [flCount, logs] = await Promise.all([
      prisma.auditLog.count({
        where: { action: "USER_LOGIN_FAILED", createdAt: { gte: since7d } },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        include: { user: { select: { email: true } } },
        take: 8,
      }),
    ]);
    failedLogins7d = flCount;
    recentLogs = logs;
  }

  const maxRegs = Math.max(1, ...events.map((e) => e._count.registrations));

  const heading = superAdmin
    ? "Platform Overview"
    : admin
      ? "Operations Overview"
      : "Organizer Overview";

  const subheading = superAdmin
    ? "Global executive control metrics queried live from PostgreSQL across users, events, finance, security, and integrations."
    : admin
      ? "Operational metrics across events, attendees, exhibitors, enquiries, and revenue."
      : "Real-time summary scoped exclusively to the events you organize.";

  const primaryKpis = admin
    ? [
        {
          label: "Total Events",
          value: totalEvents,
          sub: `${publishedEventsCount} live/published · ${completedEventsCount} completed`,
          icon: CalendarDays,
        },
        {
          label: "Total Registrations",
          value: totalRegistrations,
          sub: `${upcomingEventsCount} upcoming/active event(s)`,
          icon: Ticket,
        },
        {
          label: "Accounts & Directory",
          value: totalUsers,
          sub: `${activeUsers} active · ${suspendedUsers} suspended`,
          icon: Users,
        },
        {
          label: "Verified Revenue",
          value: formatCurrency(verifiedRevenue, "GBP"),
          sub: `${totalTransactions} tx · ${pendingPayments} pending · ${failedPayments} failed`,
          icon: CreditCard,
        },
      ]
    : [
        {
          label: "My Events",
          value: totalEvents,
          sub: `${publishedEventsCount} live/published · ${completedEventsCount} completed`,
          icon: CalendarDays,
        },
        {
          label: "My Registrations",
          value: totalRegistrations,
          sub: `${upcomingEventsCount} upcoming/active`,
          icon: Ticket,
        },
        {
          label: "Poll Votes",
          value: totalPollVotes,
          sub: "Across your event polls",
          icon: BarChart3,
        },
        {
          label: "Booth Visits",
          value: totalBoothVisits,
          sub: `${pendingExhibitors} pending approvals`,
          icon: Store,
        },
      ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold">{heading}</h1>
            <Badge variant={superAdmin ? "yellow" : "purple"}>
              {superAdmin ? "Super Admin" : admin ? "Admin" : "Organizer"}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-[#5B5866]">{subheading}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/events"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Manage Events <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard/reports"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-5 py-2.5 text-xs font-semibold"
          >
            Export Reports
          </Link>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-2xl border border-[#E7E1F0] bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">
                  {kpi.label}
                </p>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5ECFF]">
                  <Icon className="h-4 w-4 adm-accent" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-heading text-2xl sm:text-3xl font-bold">{kpi.value}</p>
              <p className="mt-1 text-xs text-[#5B5866]">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Super Admin Exclusive Governance & Security Strip */}
      {superAdmin && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link
            href="/dashboard/administrators"
            className="rounded-2xl border border-[#E7E1F0] bg-white p-4 flex items-center gap-3"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5ECFF]">
              <UserCog className="h-5 w-5 adm-accent" />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight">{adminCount}</p>
              <p className="text-[11px] text-[#5B5866]">Administrators</p>
            </div>
          </Link>
          <Link
            href="/dashboard/users?status=suspended"
            className="rounded-2xl border border-[#E7E1F0] bg-white p-4 flex items-center gap-3"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5ECFF]">
              <UserX className="h-5 w-5 adm-accent" />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight">{suspendedUsers}</p>
              <p className="text-[11px] text-[#5B5866]">Suspended Users</p>
            </div>
          </Link>
          <Link
            href="/dashboard/security"
            className="rounded-2xl border border-[#E7E1F0] bg-white p-4 flex items-center gap-3"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5ECFF]">
              <ShieldAlert className="h-5 w-5 adm-gold" />
            </span>
            <div>
              <p className="text-lg font-bold leading-tight">{failedLogins7d}</p>
              <p className="text-[11px] text-[#5B5866]">Failed Logins (7d)</p>
            </div>
          </Link>
          <Link
            href="/dashboard/health"
            className="rounded-2xl border border-[#E7E1F0] bg-white p-4 flex items-center gap-3"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5ECFF]">
              <Activity className="h-5 w-5 adm-accent" />
            </span>
            <div>
              <p className="text-sm font-bold leading-tight flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> DB Live
              </p>
              <p className="text-[11px] text-[#5B5866]">System Health</p>
            </div>
          </Link>
        </div>
      )}

      {/* Website Traffic & Analytics Charts (Admin / Super Admin) */}
      {admin && <DashboardOverviewClient />}

      {/* Capacity + Action Queues */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[#E7E1F0] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold">Registrations by Event</h2>
              <p className="text-xs text-[#5B5866]">
                Real-time capacity utilization across {admin ? "all" : "your"} events
              </p>
            </div>
            <Link href="/dashboard/registrations" className="text-xs font-semibold adm-accent hover:underline">
              View All
            </Link>
          </div>
          <div className="mt-6 space-y-4">
            {events.length === 0 ? (
              <p className="text-sm text-[#5B5866]">No events created yet.</p>
            ) : (
              events.map((ev) => {
                const pct = Math.round((ev._count.registrations / maxRegs) * 100);
                return (
                  <div key={ev.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold truncate">{ev.title}</span>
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

        <section className="lg:col-span-5 rounded-2xl border border-[#E7E1F0] bg-white p-6 flex flex-col gap-3">
          <h2 className="font-heading text-lg font-bold">Action Queues</h2>
          {admin && (
            <Link
              href="/dashboard/demo-requests"
              className="flex items-center justify-between rounded-xl border border-[#EFEBF5] p-3.5 hover:opacity-90"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium">
                <Clock className="h-4 w-4 adm-accent" /> New Demo Requests
              </span>
              <Badge variant={demoCount > 0 ? "yellow" : "gray"}>{demoCount}</Badge>
            </Link>
          )}
          <Link
            href="/dashboard/exhibitors"
            className="flex items-center justify-between rounded-xl border border-[#EFEBF5] p-3.5 hover:opacity-90"
          >
            <span className="flex items-center gap-2.5 text-sm font-medium">
              <Store className="h-4 w-4 adm-accent" /> Pending Exhibitors
            </span>
            <Badge variant={pendingExhibitors > 0 ? "yellow" : "gray"}>{pendingExhibitors}</Badge>
          </Link>
          {admin && (
            <Link
              href="/dashboard/finance"
              className="flex items-center justify-between rounded-xl border border-[#EFEBF5] p-3.5 hover:opacity-90"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium">
                <CreditCard className="h-4 w-4 adm-accent" /> Payments &amp; Billing
              </span>
              <ArrowRight className="h-4 w-4 text-[#5B5866]" />
            </Link>
          )}
          {admin && (
            <div className="mt-1 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-[#EFEBF5] p-3">
                <p className="text-[#5B5866]">Exhibitors</p>
                <p className="mt-0.5 text-base font-bold">{exhibitorCount}</p>
              </div>
              <div className="rounded-xl border border-[#EFEBF5] p-3">
                <p className="text-[#5B5866]">Attendees</p>
                <p className="mt-0.5 text-base font-bold">{attendeeCount}</p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Super Admin Recent Audit Trail */}
      {superAdmin && (
        <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold">Recent Platform Activity</h2>
            <Link href="/dashboard/audit-logs" className="text-xs font-semibold adm-accent hover:underline">
              Full Audit Log
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-[11px] uppercase tracking-wider">
                  <th scope="col" className="px-4 py-3">Action</th>
                  <th scope="col" className="px-4 py-3">Entity</th>
                  <th scope="col" className="px-4 py-3">Actor</th>
                  <th scope="col" className="px-4 py-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEBF5]">
                {recentLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 font-semibold adm-accent">{log.action}</td>
                    <td className="px-4 py-3 text-[#5B5866]">{log.entityType}</td>
                    <td className="px-4 py-3">{log.user?.email || "Public / System"}</td>
                    <td className="px-4 py-3 text-[#5B5866]">{formatDateTime(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
