"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert, Lock, UserX, Activity, KeyRound, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface SecurityMetrics {
  failedLogins7d: number;
  rateLimited7d: number;
  activeSessions: number;
  suspendedUsers: number;
  superAdminCount: number;
  adminCount: number;
}

interface SecurityEvent {
  id: string;
  action: string;
  entityType: string;
  details: Record<string, unknown>;
  createdAt: string;
  user: { name: string; email: string } | null;
}

export default function DashboardSecurityPage() {
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [accessDenied, setAccessDenied] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/security/overview")
      .then(async (r) => {
        const json = await r.json().catch(() => ({}));
        if (!r.ok) {
          setAccessDenied(json.error || "Only Super Admins can access the Security Center.");
          return;
        }
        setMetrics(json.metrics);
        setEvents(json.recentSecurityEvents || []);
      });
  }, []);

  if (accessDenied) {
    return (
      <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm font-medium text-amber-800">
        {accessDenied}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Security Center</h1>
          <p className="mt-1 text-sm text-[#5B5866]">
            Live authentication telemetry, privileged account posture, and security audit trail.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/administrators"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-4 py-2 text-xs font-semibold text-white"
          >
            Manage Admins <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/dashboard/audit-logs"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-4 py-2 text-xs font-semibold"
          >
            Full Audit Logs
          </Link>
        </div>
      </div>

      {metrics && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Failed Logins (7d)", value: metrics.failedLogins7d, icon: ShieldAlert, warn: metrics.failedLogins7d > 0 },
            { label: "Rate-Limited Attempts (7d)", value: metrics.rateLimited7d, icon: Lock, warn: metrics.rateLimited7d > 0 },
            { label: "Active DB Sessions", value: metrics.activeSessions, icon: Activity, warn: false },
            { label: "Suspended Accounts", value: metrics.suspendedUsers, icon: UserX, warn: false },
            { label: "Active Super Admins", value: metrics.superAdminCount, icon: KeyRound, warn: metrics.superAdminCount < 1 },
            { label: "Active Admins", value: metrics.adminCount, icon: KeyRound, warn: false },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="rounded-2xl border border-[#E7E1F0] bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">{c.label}</p>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5ECFF]">
                    <Icon className="h-4 w-4 adm-accent" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 font-heading text-3xl font-bold">{c.value}</p>
                {c.warn && (
                  <p className="mt-1 text-[11px] font-semibold adm-gold">Review recommended</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white">
        <div className="border-b border-[#EFEBF5] px-5 py-4">
          <h2 className="font-heading text-base font-bold">Recent Security Events</h2>
        </div>
        {events.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#5B5866]">No security events recorded yet.</p>
        ) : (
          <table className="w-full min-w-[680px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-[11px] uppercase tracking-wider">
                <th scope="col" className="px-5 py-3">Action</th>
                <th scope="col" className="px-4 py-3">Entity</th>
                <th scope="col" className="px-4 py-3">Actor</th>
                <th scope="col" className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td className="px-5 py-3 font-semibold adm-accent">{ev.action}</td>
                  <td className="px-4 py-3"><Badge>{ev.entityType}</Badge></td>
                  <td className="px-4 py-3">{ev.user?.email || "Anonymous / System"}</td>
                  <td className="px-4 py-3 text-xs text-[#5B5866]">{formatDateTime(ev.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
