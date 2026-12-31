"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  Store,
  Award,
  Video,
  Mic2,
  BarChart3,
  Network,
  MessageSquare,
  FileBarChart2,
  Sparkles,
  Mail,
  FileText,
  Globe,
  Image as ImageIcon,
  ShieldCheck,
  Settings,
  ScrollText,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Sun,
  Moon,
  Bell,
  CheckCheck,
} from "lucide-react";
import { TilluLogo } from "@/components/layout/TilluLogo";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn, formatDateTime } from "@/lib/utils";

const DASHBOARD_NAV = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Events", href: "/dashboard/events", icon: CalendarDays },
  { label: "Registrations", href: "/dashboard/registrations", icon: Ticket },
  { label: "Attendees", href: "/dashboard/attendees", icon: Users },
  { label: "Exhibitors", href: "/dashboard/exhibitors", icon: Store },
  { label: "Sponsors", href: "/dashboard/sponsors", icon: Award },
  { label: "Sessions", href: "/dashboard/sessions", icon: Video },
  { label: "Speakers", href: "/dashboard/speakers", icon: Mic2 },
  { label: "Polls", href: "/dashboard/polls", icon: BarChart3 },
  { label: "Networking", href: "/dashboard/networking", icon: Network },
  { label: "Enquiries & Chat", href: "/dashboard/messages", icon: MessageSquare },
  { label: "Demo Requests", href: "/dashboard/demo-requests", icon: Sparkles },
  { label: "Newsletter", href: "/dashboard/newsletter", icon: Mail },
  { label: "Blog CMS", href: "/dashboard/blog", icon: FileText },
  { label: "Website Pages", href: "/dashboard/pages", icon: Globe },
  { label: "Media Library", href: "/dashboard/media", icon: ImageIcon },
  { label: "Reports", href: "/dashboard/reports", icon: FileBarChart2 },
  { label: "Users & RBAC", href: "/dashboard/users", icon: ShieldCheck },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
  { label: "Audit Logs", href: "/dashboard/audit-logs", icon: ScrollText },
] as const;

interface AdminNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  linkUrl: string | null;
  readAt: string | null;
  createdAt: string;
}

export function DashboardShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string; roleLabel: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setNotifications(json.notifications || []);
        setUnreadCount(json.unreadCount ?? 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  async function markNotificationRead(id?: string, markAll = false) {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(markAll ? { markAll: true } : { id }),
      });
      setNotifications((prev) =>
        prev.map((n) =>
          markAll || n.id === id ? { ...n, readAt: n.readAt || new Date().toISOString() } : n
        )
      );
      setUnreadCount((prev) => (markAll ? 0 : Math.max(0, prev - 1)));
    } catch {
      // ignore network glitches silently
    }
  }

  const navContent = (
    <nav aria-label="Dashboard Sidebar" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
      {DASHBOARD_NAV.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-xl px-3 py-2 text-xs sm:text-[13px] font-medium transition-colors",
              active
                ? "text-white shadow-xs"
                : "text-[#3B3744] hover:bg-[#F5ECFF] hover:text-[#351064]"
            )}
          >
            {active && (
              <motion.span
                layoutId="dashboard-sidebar-pill"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                aria-hidden="true"
                className={cn(
                  "absolute inset-0 rounded-xl",
                  isDark
                    ? "bg-gradient-to-r from-[#AA874B] via-[#D8B978] to-[#F0DCA9]"
                    : "bg-[#351064]"
                )}
              />
            )}
            <Icon
              className={cn("relative z-10 h-4 w-4 shrink-0", active && isDark ? "text-[#08091F]" : "")}
              aria-hidden="true"
            />
            <span className={cn("relative z-10 truncate", active && isDark ? "font-bold text-[#08091F]" : "")}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="tillu-dashboard-shell relative flex min-h-screen bg-[#F7F4FC] transition-colors duration-300">
      <div
        aria-hidden="true"
        className="tillu-fine-grid pointer-events-none fixed inset-0 z-0 opacity-85"
      />
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-20 border-r border-[#E7E1F0] bg-white">
        <div className="flex h-16 items-center border-b border-[#EFEBF5] px-5">
          <Link href="/" aria-label="Tillu Public Website">
            <TilluLogo light={isDark} />
          </Link>
        </div>
        {navContent}
        <div className="border-t border-[#EFEBF5] p-4">
          <div className="rounded-xl bg-[#F8F7FA] p-3 text-xs">
            <p className="font-bold text-[#20043E] truncate">{user.name}</p>
            <p className="text-[#5B5866] truncate">{user.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden flex"
          >
            <div
              className="fixed inset-0 bg-[#16032C]/55 backdrop-blur-xs"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-[#EFEBF5] px-5">
                <TilluLogo light={isDark} />
                <button
                  type="button"
                  aria-label="Close sidebar"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#351064]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {navContent}
              <div className="border-t border-[#EFEBF5] p-4">
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs font-semibold text-[#351064]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[#E7E1F0] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E7E1F0] text-[#351064]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold uppercase tracking-wider text-[#351064]">
                Tillu Admin Control Center
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Notification Center Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Toggle admin notifications"
                aria-expanded={notifOpen}
                className={cn(
                  "relative inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]",
                  isDark
                    ? "border-[#D8B978]/35 bg-[#210B42] text-[#F0DCA9] hover:bg-[#32105E]"
                    : "border-[#DFD6EE] bg-[#F8F7FA] text-[#351064] hover:bg-[#EAD5FF]/50"
                )}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#DB2777] px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className={cn(
                    "absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border p-3 shadow-xl z-50",
                    isDark
                      ? "border-[#D8B978]/25 bg-[#10102D] text-[#F7F4FC]"
                      : "border-[#E7E1F0] bg-white text-[#20043E]"
                  )}
                >
                  <div className="flex items-center justify-between border-b border-current/10 pb-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">
                      Notification Center
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(undefined, true)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#54238A] hover:underline cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" /> Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#5B5866]">
                      No notifications yet. New enquiries and subscriptions appear here automatically.
                    </p>
                  ) : (
                    <ul className="max-h-72 space-y-1.5 overflow-y-auto">
                      {notifications.map((n) => (
                        <li
                          key={n.id}
                          className={cn(
                            "rounded-xl border p-2.5 text-xs transition-colors",
                            n.readAt
                              ? "border-transparent opacity-75"
                              : isDark
                                ? "border-[#D8B978]/25 bg-[#210B42]/75"
                                : "border-[#EAD5FF] bg-[#F8F4FF]"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={n.linkUrl || "/dashboard"}
                              onClick={() => {
                                if (!n.readAt) markNotificationRead(n.id);
                                setNotifOpen(false);
                              }}
                              className="font-bold hover:underline"
                            >
                              {n.title}
                            </Link>
                            {!n.readAt && (
                              <button
                                type="button"
                                onClick={() => markNotificationRead(n.id)}
                                className="shrink-0 text-[10px] font-semibold underline cursor-pointer"
                              >
                                Read
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] opacity-85 line-clamp-2">{n.body}</p>
                          <p className="mt-1 text-[10px] opacity-60">
                            {formatDateTime(n.createdAt)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <div
              role="group"
              aria-label="Theme switcher"
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full border p-0.5 transition-colors",
                isDark
                  ? "border-[#D8B978]/35 bg-[#10102D]"
                  : "border-[#DFD6EE] bg-[#F8F7FA]"
              )}
            >
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-label="Switch to light mode"
                aria-pressed={!isDark}
                title="Light Mode"
                className={cn(
                  "inline-flex h-7 w-7 items-center justify-center rounded-full transition-all cursor-pointer",
                  !isDark
                    ? "bg-gradient-to-br from-[#F0DCA9] to-[#D8B978] text-[#08091F] shadow-xs"
                    : "text-[#B8B6C8] hover:text-[#F0DCA9]"
                )}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-label="Switch to dark mode"
                aria-pressed={isDark}
                title="Dark Mode"
                className={cn(
                  "inline-flex h-7 w-7 items-center justify-center rounded-full transition-all cursor-pointer",
                  isDark
                    ? "bg-gradient-to-br from-[#8060C9] to-[#32105E] text-[#F0DCA9] shadow-xs"
                    : "text-[#655B75] hover:text-[#351064]"
                )}
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <Link
              href="/events"
              aria-label="Live Directory"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-[#F8F7FA] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-[#351064] hover:bg-[#EAD5FF]/50"
            >
              <span className="hidden sm:inline">Live Directory</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <span className="hidden md:inline-flex rounded-full bg-[#EAD5FF]/70 px-3 py-1 text-xs font-bold text-[#351064]">
              {user.roleLabel}
            </span>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
