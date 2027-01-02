"use client";

import { useEffect, useState } from "react";
import { Bell, Send, CheckCheck, CheckCircle2, AlertCircle, Mail } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface NotifRow {
  id: string;
  type: string;
  title: string;
  body: string;
  linkUrl: string | null;
  readAt: string | null;
  createdAt: string;
}

export default function DashboardNotificationsPage() {
  const [items, setItems] = useState<NotifRow[]>([]);
  const [unread, setUnread] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetRole, setTargetRole] = useState("ATTENDEE");
  const [emailConfigured, setEmailConfigured] = useState<boolean | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load() {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      const json = await res.json();
      setItems(json.notifications || []);
      setUnread(json.unreadCount ?? 0);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setItems(json.notifications || []);
        setUnread(json.unreadCount ?? 0);
      })
      .catch(() => {});
    fetch("/api/health")
      .then((r) => r.json().catch(() => null))
      .then((h) => {
        if (!active || !h) return;
        setEmailConfigured(Boolean(h?.integrations?.email?.configured));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    load();
  }

  async function sendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/notifications/broadcast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, targetRole }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Unable to send announcement." });
      return;
    }
    setNotice({ type: "success", text: `Announcement delivered to ${json.sent} active user(s).` });
    setTitle("");
    setBody("");
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Notifications &amp; Announcements</h1>
          <p className="mt-1 text-sm text-[#5B5866]">
            Review your system inbox and broadcast real database-backed announcements to selected roles.
          </p>
        </div>
        {unread > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read ({unread})
          </button>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "error"
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-emerald-300 bg-emerald-50 text-emerald-700"
          }`}
        >
          {notice.type === "error" ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          {notice.text}
        </div>
      )}

      <form onSubmit={sendAnnouncement} className="rounded-2xl border border-[#E7E1F0] bg-white p-6 space-y-4">
        <h2 className="font-heading text-base font-bold">Broadcast Announcement</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="an-title" className="block text-xs font-semibold mb-1">Title *</label>
            <input
              id="an-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Scheduled Maintenance Window"
              className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="an-role" className="block text-xs font-semibold mb-1">Target Audience</label>
            <select
              id="an-role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm font-semibold"
            >
              <option value="ATTENDEE">Attendees</option>
              <option value="EXHIBITOR">Exhibitors</option>
              <option value="EVENT_ORGANIZER">Event Organizers</option>
              <option value="ADMIN">Admins (Super Admin only)</option>
              <option value="ALL">All Users (Super Admin only)</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="an-body" className="block text-xs font-semibold mb-1">Message *</label>
          <textarea
            id="an-body"
            rows={3}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a clear message to deliver to active users..."
            className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" /> Send Announcement
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-[#E7E1F0] bg-white divide-y divide-[#EFEBF5]">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5B5866]">
            No notifications in your inbox yet.
          </div>
        ) : (
          items.map((n) => (
            <div key={n.id} className="flex items-start gap-3 p-4">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5ECFF]">
                <Bell className="h-4 w-4 adm-accent" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <Badge variant={n.readAt ? "gray" : "yellow"}>{n.readAt ? "Read" : "Unread"}</Badge>
                </div>
                <p className="mt-0.5 text-xs text-[#5B5866]">{n.body}</p>
                <p className="mt-1 text-[11px] text-[#5B5866]">{formatDateTime(n.createdAt)}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Transactional Email Templates Library */}
      <section className="rounded-2xl border p-6 space-y-4 adm-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-base font-bold">Transactional Email Templates</h2>
            <p className="text-xs adm-muted">
              System email templates triggered by authentication, registration, and event workflows.
            </p>
          </div>
          <Badge variant={emailConfigured ? "green" : "yellow"}>
            {emailConfigured === null
              ? "Checking provider..."
              : emailConfigured
                ? "Email Provider Connected"
                : "Configuration Required (RESEND_API_KEY / SMTP_*)"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[
            { name: "Welcome Email", trigger: "Account registration", subject: "Welcome to Tillu — Your Event Workspace" },
            { name: "OTP Verification", trigger: "Email verification flow", subject: "Verify your Tillu email address" },
            { name: "Password Reset", trigger: "Forgot password request", subject: "Reset your Tillu password" },
            { name: "Registration Confirmation", trigger: "Event sign-up", subject: "You're registered — Ticket & QR Code" },
            { name: "Event Reminder", trigger: "Scheduled event notice", subject: "Reminder: Your upcoming Tillu event" },
            { name: "Cancellation Notice", trigger: "Event / registration cancel", subject: "Update regarding your Tillu registration" },
          ].map((tpl) => (
            <div key={tpl.name} className="rounded-xl border p-4 space-y-1.5 adm-card">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 adm-accent" aria-hidden="true" />
                <p className="text-sm font-semibold">{tpl.name}</p>
              </div>
              <p className="text-[11px] adm-muted">Trigger: {tpl.trigger}</p>
              <p className="text-xs adm-muted truncate">Subject: {tpl.subject}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
