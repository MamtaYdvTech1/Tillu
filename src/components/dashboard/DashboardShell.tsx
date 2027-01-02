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
  ChevronRight,
} from "lucide-react";
import { TilluLogo } from "@/components/layout/TilluLogo";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn, formatDateTime } from "@/lib/utils";

const DASHBOARD_NAV_GROUPS = [
  {
    group: "Overview & Events",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Events", href: "/dashboard/events", icon: CalendarDays },
      { label: "Registrations", href: "/dashboard/registrations", icon: Ticket },
      { label: "Attendees", href: "/dashboard/attendees", icon: Users },
    ],
  },
  {
    group: "Venue & Engagement",
    items: [
      { label: "Exhibitors", href: "/dashboard/exhibitors", icon: Store },
      { label: "Sponsors", href: "/dashboard/sponsors", icon: Award },
      { label: "Sessions", href: "/dashboard/sessions", icon: Video },
      { label: "Speakers", href: "/dashboard/speakers", icon: Mic2 },
      { label: "Polls", href: "/dashboard/polls", icon: BarChart3 },
      { label: "Networking", href: "/dashboard/networking", icon: Network },
    ],
  },
  {
    group: "CRM & Content",
    items: [
      { label: "Enquiries & Chat", href: "/dashboard/messages", icon: MessageSquare },
      { label: "Demo Requests", href: "/dashboard/demo-requests", icon: Sparkles },
      { label: "Newsletter", href: "/dashboard/newsletter", icon: Mail },
      { label: "Blog CMS", href: "/dashboard/blog", icon: FileText },
      { label: "Website Pages", href: "/dashboard/pages", icon: Globe },
      { label: "Media Library", href: "/dashboard/media", icon: ImageIcon },
    ],
  },
  {
    group: "Analytics & Governance",
    items: [
      { label: "Reports", href: "/dashboard/reports", icon: FileBarChart2 },
      { label: "Users & RBAC", href: "/dashboard/users", icon: ShieldCheck },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
      { label: "Audit Logs", href: "/dashboard/audit-logs", icon: ScrollText },
    ],
  },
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
  const { theme, toggleTheme } = useTheme();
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
    <nav
      aria-label="Dashboard Sidebar"
      className="tillu-admin-scroll flex-1 space-y-4 overflow-y-auto px-3 py-4"
    >
      {DASHBOARD_NAV_GROUPS.map((section, groupIdx) => (
        <div key={section.group} className="space-y-1">
          <div className="flex items-center justify-between px-3 pt-1">
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-[0.14em]",
                isDark ? "text-[#BBA6EF]/75" : "text-[#6B6380]"
              )}
            >
              {section.group}
            </span>
            {groupIdx === 0 && (
              <span
                aria-hidden="true"
                className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live
              </span>
            )}
          </div>
          <div className="space-y-0.5">
            {section.items.map((item) => {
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
                    "tillu-sidebar-link group relative flex items-center justify-between gap-2 overflow-hidden rounded-xl px-2.5 py-1.5 text-xs sm:text-[13px] font-medium transition-all duration-200",
                    active
                      ? isDark
                        ? "text-[#08091F]"
                        : "text-white"
                      : isDark
                        ? "text-[#C9C1E8] hover:bg-[#32105E]/70 hover:text-[#F0DCA9] hover:translate-x-0.5"
                        : "text-[#3B3744] hover:bg-[#F3EAFF] hover:text-[#20043E] hover:translate-x-0.5"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-sidebar-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-0 rounded-xl shadow-sm",
                        isDark
                          ? "bg-gradient-to-r from-[#AA874B] via-[#D8B978] to-[#F0DCA9] shadow-[0_8px_22px_-8px_rgba(216,185,120,0.65)]"
                          : "bg-gradient-to-r from-[#351064] via-[#46167F] to-[#54238A] shadow-[0_10px_22px_-10px_rgba(53,16,100,0.65)]"
                      )}
                    />
                  )}
                  <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all duration-200 group-hover:scale-105",
                        active
                          ? isDark
                            ? "bg-[#08091F]/15 text-[#08091F]"
                            : "bg-white/15 text-[#FFC400]"
                          : isDark
                            ? "bg-[#210B42]/80 text-[#BBA6EF] group-hover:bg-[#54238A]/70 group-hover:text-[#F0DCA9]"
                            : "bg-[#F5ECFF] text-[#54238A] group-hover:bg-[#EAD5FF] group-hover:text-[#20043E]"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        "truncate",
                        active && isDark ? "font-bold text-[#08091F]" : active ? "font-semibold" : ""
                      )}
                    >
                      {item.label}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 h-3.5 w-3.5 shrink-0 transition-all duration-200",
                      active
                        ? isDark
                          ? "opacity-90 text-[#08091F]"
                          : "opacity-90 text-[#FFC400]"
                        : "opacity-0 -translate-x-1 group-hover:opacity-75 group-hover:translate-x-0"
                    )}
                  />
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div
      className={cn(
        "tillu-dashboard-shell relative flex min-h-screen transition-colors duration-300",
        isDark
          ? "bg-gradient-to-br from-[#050612] via-[#0B0924] to-[#1A0838]"
          : "bg-gradient-to-br from-[#FBF9FF] via-[#F5EEFF] to-[#EFE4FF]"
      )}
    >
      {/* Professional Atmospheric Admin Background Layers */}
      <div
        aria-hidden="true"
        className="tillu-fine-grid tillu-admin-grid-drift pointer-events-none fixed inset-0 z-0 opacity-85"
      />
      <div
        aria-hidden="true"
        className={cn(
          "tillu-ambient-sweep pointer-events-none fixed -top-28 right-[-8%] z-0 h-[460px] w-[460px] rounded-full blur-[120px]",
          isDark ? "bg-[#54238A]/35" : "bg-[#DFC4FF]/65"
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "tillu-ambient-sweep pointer-events-none fixed -bottom-28 left-[16%] z-0 h-[400px] w-[400px] rounded-full blur-[120px]",
          isDark ? "bg-[#D8B978]/14" : "bg-[#F3EAFF]/90"
        )}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className={cn(
          "pointer-events-none fixed inset-0 z-0 h-full w-full",
          isDark ? "opacity-55" : "opacity-45"
        )}
      >
        <defs>
          <linearGradient id="adminRibbonPurple" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={isDark ? "#54238A" : "#C9A7FF"} stopOpacity="0" />
            <stop offset="50%" stopColor={isDark ? "#BBA6EF" : "#8060C9"} stopOpacity={isDark ? "0.55" : "0.42"} />
            <stop offset="100%" stopColor={isDark ? "#D8B978" : "#D6B36A"} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="adminRibbonGold" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDark ? "#F0DCA9" : "#D8B978"} stopOpacity="0" />
            <stop offset="50%" stopColor={isDark ? "#D8B978" : "#B68CE8"} stopOpacity={isDark ? "0.45" : "0.32"} />
            <stop offset="100%" stopColor={isDark ? "#54238A" : "#EAD5FF"} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M -60 220 Q 380 80 760 240 T 1500 180"
          fill="none"
          stroke="url(#adminRibbonPurple)"
          strokeWidth="2"
          className="tillu-ribbon-flow"
        />
        <path
          d="M -80 620 Q 420 460 880 630 T 1520 560"
          fill="none"
          stroke="url(#adminRibbonGold)"
          strokeWidth="1.75"
          className="tillu-ribbon-flow"
        />
        <path
          d="M 180 900 Q 620 480 1120 340 T 1500 80"
          fill="none"
          stroke="url(#adminRibbonPurple)"
          strokeWidth="1.25"
          className="tillu-ribbon-flow"
        />
      </svg>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-20 border-r border-[#E7E1F0] bg-gradient-to-b from-white via-[#FCF9FF] to-[#F6F0FF] shadow-[4px_0_24px_-16px_rgba(32,4,62,0.12)]">
        <div className="flex h-16 items-center justify-between border-b border-[#EFEBF5] px-5">
          <Link href="/" aria-label="Tillu Public Website" className="transition-transform duration-200 hover:scale-[1.03]">
            <TilluLogo light={isDark} />
          </Link>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
              isDark
                ? "bg-[#D8B978]/15 text-[#F0DCA9] border border-[#D8B978]/30"
                : "bg-[#F3EAFF] text-[#351064] border border-[#DFD6EE]"
            )}
          >
            Admin
          </span>
        </div>
        {navContent}
        <div className="border-t border-[#EFEBF5] p-4">
          <div className="rounded-xl border border-[#EFEBF5] bg-[#F8F7FA] p-3 text-xs transition-all duration-200 hover:border-[#54238A]/30 hover:shadow-xs">
            <p className="font-bold text-[#20043E] truncate">{user.name}</p>
            <p className="text-[#5B5866] truncate">{user.roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs font-semibold text-[#351064] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5ECFF] hover:shadow-xs active:scale-[0.98] cursor-pointer"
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[#E7E1F0] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E7E1F0] text-[#351064] transition-transform hover:scale-105 active:scale-95"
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
                  "relative inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]",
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
                        className={cn(
                          "inline-flex items-center gap-1 text-[11px] font-semibold hover:underline cursor-pointer",
                          isDark ? "text-[#F0DCA9]" : "text-[#54238A]"
                        )}
                      >
                        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" /> Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p
                      className={cn(
                        "py-6 text-center text-xs",
                        isDark ? "text-[#C9C1E8]" : "text-[#5B5866]"
                      )}
                    >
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

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={isDark}
              title={isDark ? "Dark Mode — Switch to Light Mode" : "Light Mode — Switch to Dark Mode"}
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]",
                isDark
                  ? "border-[#D8B978]/35 bg-[#210B42] text-[#D8B978] hover:bg-[#32105E]"
                  : "border-[#DFD6EE] bg-[#F8F7FA] text-[#351064] hover:bg-[#EAD5FF]/50"
              )}
            >
              {isDark ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/events"
              aria-label="Live Directory"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-[#F8F7FA] px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-[#351064] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EAD5FF]/50 hover:shadow-xs"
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
          <motion.div
            key={pathname}
            initial={{ opacity: 0.94, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="tillu-admin-stage"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
