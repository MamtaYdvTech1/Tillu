"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  UserCog,
  Building2,
  Briefcase,
  Store,
  Award,
  Video,
  Mic2,
  BarChart3,
  Network,
  MessageSquare,
  LifeBuoy,
  FileBarChart2,
  Sparkles,
  Mail,
  FileText,
  Globe,
  Image as ImageIcon,
  ShieldCheck,
  ShieldAlert,
  Settings,
  ScrollText,
  CreditCard,
  Layers,
  Activity,
  Bell,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Sun,
  Moon,
  CheckCheck,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ChevronDown,
  User as UserIcon,
} from "lucide-react";
import { TilluLogo } from "@/components/layout/TilluLogo";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn, formatDateTime } from "@/lib/utils";

type RoleKey = "SUPER_ADMIN" | "ADMIN" | "EVENT_ORGANIZER" | "EXHIBITOR" | "ATTENDEE";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  roles: RoleKey[];
  exact?: boolean;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const ALL_ADMIN_ROLES: RoleKey[] = ["SUPER_ADMIN", "ADMIN", "EVENT_ORGANIZER"];

const NAV_GROUPS: NavGroup[] = [
  {
    group: "Overview & Events",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ALL_ADMIN_ROLES, exact: true },
      { label: "Events", href: "/dashboard/events", icon: CalendarDays, roles: ALL_ADMIN_ROLES },
      { label: "Registrations", href: "/dashboard/registrations", icon: Ticket, roles: ALL_ADMIN_ROLES },
      { label: "Attendees", href: "/dashboard/attendees", icon: Users, roles: ALL_ADMIN_ROLES },
      { label: "Organizations", href: "/dashboard/organizations", icon: Building2, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Event Organizers", href: "/dashboard/organizers", icon: Briefcase, roles: ["SUPER_ADMIN", "ADMIN"] },
    ],
  },
  {
    group: "Venue & Engagement",
    items: [
      { label: "Exhibitors", href: "/dashboard/exhibitors", icon: Store, roles: ALL_ADMIN_ROLES },
      { label: "Sponsors", href: "/dashboard/sponsors", icon: Award, roles: ALL_ADMIN_ROLES },
      { label: "Sessions", href: "/dashboard/sessions", icon: Video, roles: ALL_ADMIN_ROLES },
      { label: "Speakers", href: "/dashboard/speakers", icon: Mic2, roles: ALL_ADMIN_ROLES },
      { label: "Polls", href: "/dashboard/polls", icon: BarChart3, roles: ALL_ADMIN_ROLES },
      { label: "Networking", href: "/dashboard/networking", icon: Network, roles: ALL_ADMIN_ROLES },
    ],
  },
  {
    group: "CRM & Content",
    items: [
      { label: "Enquiries & Chat", href: "/dashboard/messages", icon: MessageSquare, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Support Tickets", href: "/dashboard/support", icon: LifeBuoy, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Demo Requests", href: "/dashboard/demo-requests", icon: Sparkles, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Newsletter", href: "/dashboard/newsletter", icon: Mail, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell, roles: ALL_ADMIN_ROLES },
      { label: "Blog CMS", href: "/dashboard/blog", icon: FileText, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Website Pages", href: "/dashboard/pages", icon: Globe, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Media Library", href: "/dashboard/media", icon: ImageIcon, roles: ALL_ADMIN_ROLES },
    ],
  },
  {
    group: "Finance & Billing",
    items: [
      { label: "Payments & Billing", href: "/dashboard/finance", icon: CreditCard, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Subscriptions & Plans", href: "/dashboard/subscriptions", icon: Layers, roles: ["SUPER_ADMIN", "ADMIN"] },
    ],
  },
  {
    group: "Analytics & Governance",
    items: [
      { label: "Analytics & Reports", href: "/dashboard/reports", icon: FileBarChart2, roles: ALL_ADMIN_ROLES },
      { label: "Users", href: "/dashboard/users", icon: Users, roles: ["SUPER_ADMIN", "ADMIN"] },
      { label: "Administrators", href: "/dashboard/administrators", icon: UserCog, roles: ["SUPER_ADMIN"] },
      { label: "Roles & Permissions", href: "/dashboard/roles", icon: ShieldCheck, roles: ["SUPER_ADMIN"] },
      { label: "Security Center", href: "/dashboard/security", icon: ShieldAlert, roles: ["SUPER_ADMIN"] },
      { label: "Audit Logs", href: "/dashboard/audit-logs", icon: ScrollText, roles: ["SUPER_ADMIN"] },
      { label: "System Health", href: "/dashboard/health", icon: Activity, roles: ["SUPER_ADMIN"] },
      { label: "Settings", href: "/dashboard/settings", icon: Settings, roles: ["SUPER_ADMIN", "ADMIN"] },
    ],
  },
  // Dedicated non-admin role workspaces
  {
    group: "Workspace",
    items: [
      { label: "Exhibitor Hub", href: "/exhibitor", icon: Store, roles: ["EXHIBITOR"] },
      { label: "My Events & Tickets", href: "/my-events", icon: Ticket, roles: ["ATTENDEE", "EXHIBITOR"] },
      { label: "Browse Events", href: "/events", icon: CalendarDays, roles: ["ATTENDEE", "EXHIBITOR"] },
      { label: "Networking Hub", href: "/networking", icon: Network, roles: ["ATTENDEE", "EXHIBITOR"] },
    ],
  },
];

interface AdminNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  linkUrl: string | null;
  readAt: string | null;
  createdAt: string;
}

const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Platform Overview",
  "/dashboard/users": "Users Directory",
  "/dashboard/administrators": "Administrators",
  "/dashboard/events": "Events",
  "/dashboard/organizations": "Organizations",
  "/dashboard/organizers": "Event Organizers",
  "/dashboard/attendees": "Attendees",
  "/dashboard/exhibitors": "Exhibitors",
  "/dashboard/sponsors": "Sponsors",
  "/dashboard/registrations": "Registrations",
  "/dashboard/sessions": "Sessions",
  "/dashboard/speakers": "Speakers",
  "/dashboard/polls": "Live Polls",
  "/dashboard/networking": "Networking",
  "/dashboard/blog": "Blog CMS",
  "/dashboard/pages": "Website Pages & SEO",
  "/dashboard/media": "Media Library",
  "/dashboard/finance": "Payments & Billing",
  "/dashboard/subscriptions": "Subscriptions & Plans",
  "/dashboard/reports": "Analytics & Reports",
  "/dashboard/notifications": "Notifications & Announcements",
  "/dashboard/messages": "Enquiries & Chat",
  "/dashboard/support": "Support Tickets",
  "/dashboard/demo-requests": "Demo Requests",
  "/dashboard/newsletter": "Newsletter",
  "/dashboard/roles": "Roles & Permissions",
  "/dashboard/audit-logs": "Audit Logs",
  "/dashboard/security": "Security Center",
  "/dashboard/health": "Integrations & System Health",
  "/dashboard/settings": "Platform Settings",
  "/exhibitor": "Exhibitor Workspace",
  "/my-events": "My Events & QR Tickets",
  "/networking": "Networking Hub",
};

const COLLAPSE_KEY = "tillu-sidebar-collapsed";

export function DashboardShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string; roleLabel: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const roleKey = (user.role as RoleKey) || "ATTENDEE";

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(COLLAPSE_KEY) === "1") {
        Promise.resolve().then(() => setCollapsed(true));
      }
    } catch {
      // ignore
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  const visibleGroups = useMemo(
    () =>
      NAV_GROUPS.map((g) => ({
        group: g.group,
        items: g.items.filter((item) => item.roles.includes(roleKey)),
      })).filter((g) => g.items.length > 0),
    [roleKey]
  );

  const allVisibleItems = useMemo(
    () => visibleGroups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.group }))),
    [visibleGroups]
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allVisibleItems.slice(0, 6);
    return allVisibleItems
      .filter((i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q))
      .slice(0, 8);
  }, [allVisibleItems, searchQuery]);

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
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchOpen(false);
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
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
      // ignore network glitches
    }
  }

  const initials = (user.name || user.email || "U")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const roleBadgeLabel =
    roleKey === "SUPER_ADMIN"
      ? "Super Admin"
      : roleKey === "ADMIN"
        ? "Admin"
        : roleKey === "EVENT_ORGANIZER"
          ? "Organizer"
          : roleKey === "EXHIBITOR"
            ? "Exhibitor"
            : "Attendee";

  const portalTitle =
    roleKey === "SUPER_ADMIN"
      ? "Control Center"
      : roleKey === "ADMIN"
        ? "Admin Console"
        : roleKey === "EVENT_ORGANIZER"
          ? "Organizer Studio"
          : roleKey === "EXHIBITOR"
            ? "Exhibitor Hub"
            : "Attendee Portal";

  const currentPageTitle = ROUTE_TITLES[pathname] || "Workspace";

  function isRouteActive(item: NavItem) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  function toggleGroup(groupName: string) {
    setClosedGroups((prev) => ({ ...prev, [groupName]: !prev[groupName] }));
  }

  function renderNavList(isCollapsed: boolean) {
    return (
      <nav
        aria-label="Dashboard Sidebar"
        className="adm-sidebar-scroll flex-1 space-y-2.5 overflow-y-auto px-2.5 py-3"
      >
        {visibleGroups.map((section) => {
          const isGroupClosed = !isCollapsed && Boolean(closedGroups[section.group]);
          return (
            <div key={section.group} className="space-y-0.5">
              {!isCollapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(section.group)}
                  aria-expanded={!isGroupClosed}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.13em] cursor-pointer transition-colors hover:opacity-100 opacity-90"
                  style={{ color: "var(--adm-group-label)" }}
                >
                  <span className="truncate">{section.group}</span>
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 shrink-0 transition-transform duration-150",
                      isGroupClosed ? "-rotate-90" : "rotate-0"
                    )}
                    aria-hidden="true"
                  />
                </button>
              )}
              {!isGroupClosed && (
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = isRouteActive(item);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={isCollapsed ? item.label : undefined}
                        aria-label={isCollapsed ? item.label : undefined}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "adm-nav-item group relative flex items-center rounded-xl text-[12.5px] font-medium transition-colors duration-150",
                          isCollapsed ? "justify-center px-2 py-2" : "justify-between gap-2 px-2 py-1.5"
                        )}
                        style={{
                          backgroundColor: active ? "var(--adm-accent)" : "transparent",
                          color: active ? "var(--adm-accent-contrast)" : "var(--adm-text)",
                        }}
                      >
                        <span className={cn("flex min-w-0 items-center", isCollapsed ? "justify-center" : "gap-2")}>
                          <span
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors"
                            style={{
                              backgroundColor: active ? "var(--adm-accent-icon-bg)" : "var(--adm-accent-soft)",
                              color: active ? "var(--adm-accent-contrast)" : "var(--adm-accent)",
                            }}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </span>
                          {!isCollapsed && (
                            <span className={cn("truncate", active ? "font-semibold" : "font-medium")}>
                              {item.label}
                            </span>
                          )}
                        </span>
                        {!isCollapsed && active && (
                          <ChevronRight
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: "var(--adm-accent-contrast)" }}
                            aria-hidden="true"
                          />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    );
  }

  return (
    <div
      className="tillu-dashboard-shell relative flex min-h-screen transition-colors duration-200"
      style={{ backgroundColor: "var(--adm-bg)", color: "var(--adm-text)" }}
    >
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r transition-[width] duration-200",
          collapsed ? "lg:w-[76px]" : "lg:w-64"
        )}
        style={{
          backgroundColor: "var(--adm-sidebar)",
          borderColor: "var(--adm-border)",
          color: "var(--adm-text)",
        }}
      >
        <div
          className={cn(
            "flex h-16 items-center border-b px-3.5",
            collapsed ? "justify-center" : "justify-between gap-2"
          )}
          style={{ borderColor: "var(--adm-border)" }}
        >
          <Link
            href={roleKey === "ATTENDEE" ? "/my-events" : roleKey === "EXHIBITOR" ? "/exhibitor" : "/dashboard"}
            aria-label="Tillu Home"
            className="flex min-w-0 items-center"
          >
            <TilluLogo light={isDark} compact={collapsed} className={collapsed ? "" : "scale-[0.86] origin-left"} />
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border cursor-pointer transition-colors"
              style={{
                borderColor: "var(--adm-border)",
                backgroundColor: "var(--adm-card)",
                color: "var(--adm-muted)",
              }}
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-2.5">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer transition-colors"
              style={{
                borderColor: "var(--adm-border)",
                backgroundColor: "var(--adm-card)",
                color: "var(--adm-muted)",
              }}
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {renderNavList(collapsed)}

        {/* Sidebar Footer: Profile, Theme & Sign Out */}
        <div
          className="border-t p-3 space-y-2"
          style={{ borderColor: "var(--adm-border)" }}
        >
          {!collapsed ? (
            <div
              className="flex items-center gap-2.5 rounded-xl border p-2.5"
              style={{
                backgroundColor: "var(--adm-card)",
                borderColor: "var(--adm-border)",
              }}
            >
              <span
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                style={{
                  backgroundColor: "var(--adm-accent-soft)",
                  color: "var(--adm-accent)",
                }}
              >
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold" style={{ color: "var(--adm-text)" }}>
                  {user.name}
                </p>
                <p className="truncate text-[11px] font-medium" style={{ color: "var(--adm-gold)" }}>
                  {roleBadgeLabel}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title={`${user.name} (${roleBadgeLabel})`}>
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold"
                style={{
                  backgroundColor: "var(--adm-accent-soft)",
                  color: "var(--adm-accent)",
                }}
              >
                {initials}
              </span>
            </div>
          )}

          <div className={cn("flex gap-1.5", collapsed ? "flex-col items-center" : "items-center")}>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors",
                collapsed ? "h-9 w-9" : "flex-1 py-2 px-2.5"
              )}
              style={{
                borderColor: "var(--adm-border)",
                backgroundColor: "var(--adm-card)",
                color: "var(--adm-text)",
              }}
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5" style={{ color: "var(--adm-gold)" }} aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" style={{ color: "var(--adm-accent)" }} aria-hidden="true" />
              )}
              {!collapsed && <span>{isDark ? "Light" : "Dark"}</span>}
            </button>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              aria-label="Sign Out"
              title="Sign Out"
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors",
                collapsed ? "h-9 w-9" : "flex-1 py-2 px-2.5"
              )}
              style={{
                borderColor: "var(--adm-border)",
                backgroundColor: "var(--adm-card)",
                color: "var(--adm-text)",
              }}
            >
              <LogOut className="h-3.5 w-3.5" style={{ color: "var(--adm-muted)" }} aria-hidden="true" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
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
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r shadow-2xl"
              style={{
                backgroundColor: "var(--adm-sidebar)",
                borderColor: "var(--adm-border)",
                color: "var(--adm-text)",
              }}
            >
              <div
                className="flex h-16 items-center justify-between border-b px-4"
                style={{ borderColor: "var(--adm-border)" }}
              >
                <TilluLogo light={isDark} className="scale-[0.86] origin-left" />
                <button
                  type="button"
                  aria-label="Close sidebar"
                  onClick={() => setSidebarOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer"
                  style={{
                    borderColor: "var(--adm-border)",
                    color: "var(--adm-text)",
                  }}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderNavList(false)}
              <div className="border-t p-3 space-y-2" style={{ borderColor: "var(--adm-border)" }}>
                <div
                  className="flex items-center gap-2.5 rounded-xl border p-2.5"
                  style={{ backgroundColor: "var(--adm-card)", borderColor: "var(--adm-border)" }}
                >
                  <span
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{ backgroundColor: "var(--adm-accent-soft)", color: "var(--adm-accent)" }}
                  >
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold" style={{ color: "var(--adm-text)" }}>
                      {user.name}
                    </p>
                    <p className="truncate text-[11px]" style={{ color: "var(--adm-gold)" }}>
                      {roleBadgeLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer"
                  style={{
                    borderColor: "var(--adm-border)",
                    backgroundColor: "var(--adm-card)",
                    color: "var(--adm-text)",
                  }}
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
      <div
        className={cn(
          "relative z-10 flex flex-1 flex-col min-w-0 transition-[padding] duration-200",
          collapsed ? "lg:pl-[76px]" : "lg:pl-64"
        )}
      >
        {/* Sticky Enterprise Header */}
        <header
          className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6 lg:px-8"
          style={{
            backgroundColor: "var(--adm-header-bg)",
            borderColor: "var(--adm-border)",
            color: "var(--adm-text)",
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard menu"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border cursor-pointer"
              style={{
                borderColor: "var(--adm-border)",
                backgroundColor: "var(--adm-card)",
                color: "var(--adm-text)",
              }}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: "var(--adm-muted)" }}>
                <span className="truncate">Tillu</span>
                <span aria-hidden="true">/</span>
                <span className="truncate font-semibold" style={{ color: "var(--adm-gold)" }}>
                  {portalTitle}
                </span>
              </div>
              <p className="truncate text-sm font-bold leading-tight" style={{ color: "var(--adm-text)" }}>
                {currentPageTitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Global Route Search */}
            <div className="relative hidden md:block" ref={searchRef}>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5"
                  style={{ color: "var(--adm-muted)" }}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchMatches[0]) {
                      router.push(searchMatches[0].href);
                      setSearchOpen(false);
                      setSearchQuery("");
                    }
                  }}
                  placeholder="Jump to module..."
                  aria-label="Jump to dashboard module"
                  className="h-9 w-48 lg:w-60 rounded-full border pl-8 pr-3 text-xs focus:outline-none"
                  style={{
                    backgroundColor: "var(--adm-card)",
                    borderColor: "var(--adm-border)",
                    color: "var(--adm-text)",
                  }}
                />
              </div>

              {searchOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-2xl border p-1.5 shadow-xl z-50"
                  style={{
                    backgroundColor: "var(--adm-card)",
                    borderColor: "var(--adm-border)",
                  }}
                >
                  {searchMatches.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs" style={{ color: "var(--adm-muted)" }}>
                      No matching modules.
                    </p>
                  ) : (
                    searchMatches.map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.href}
                          type="button"
                          onClick={() => {
                            router.push(m.href);
                            setSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="adm-menu-item flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer"
                          style={{ color: "var(--adm-text)" }}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--adm-accent)" }} />
                          <span className="truncate font-medium">{m.label}</span>
                          <span className="ml-auto text-[10px]" style={{ color: "var(--adm-muted)" }}>
                            {m.group}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Toggle notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors"
                style={{
                  borderColor: "var(--adm-border)",
                  backgroundColor: "var(--adm-card)",
                  color: "var(--adm-text)",
                }}
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span
                    className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold"
                    style={{ backgroundColor: "var(--adm-gold)", color: "#140a2a" }}
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border p-3 shadow-xl z-50"
                  style={{
                    backgroundColor: "var(--adm-card)",
                    borderColor: "var(--adm-border)",
                    color: "var(--adm-text)",
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b pb-2 mb-2"
                    style={{ borderColor: "var(--adm-border)" }}
                  >
                    <span className="text-xs font-bold uppercase tracking-wider">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(undefined, true)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold hover:underline cursor-pointer"
                        style={{ color: "var(--adm-accent)" }}
                      >
                        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" /> Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="py-6 text-center text-xs" style={{ color: "var(--adm-muted)" }}>
                      No notifications yet.
                    </p>
                  ) : (
                    <ul className="max-h-72 space-y-1.5 overflow-y-auto">
                      {notifications.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-xl border p-2.5 text-xs"
                          style={{
                            borderColor: n.readAt ? "transparent" : "var(--adm-border)",
                            backgroundColor: n.readAt ? "transparent" : "var(--adm-accent-soft)",
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={n.linkUrl || "/dashboard"}
                              onClick={() => {
                                if (!n.readAt) markNotificationRead(n.id);
                                setNotifOpen(false);
                              }}
                              className="font-bold hover:underline"
                              style={{ color: "var(--adm-text)" }}
                            >
                              {n.title}
                            </Link>
                            {!n.readAt && (
                              <button
                                type="button"
                                onClick={() => markNotificationRead(n.id)}
                                className="shrink-0 text-[10px] font-semibold underline cursor-pointer"
                                style={{ color: "var(--adm-accent)" }}
                              >
                                Read
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] line-clamp-2" style={{ color: "var(--adm-muted)" }}>
                            {n.body}
                          </p>
                          <p className="mt-1 text-[10px]" style={{ color: "var(--adm-muted)" }}>
                            {formatDateTime(n.createdAt)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={isDark}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-colors"
              style={{
                borderColor: "var(--adm-border)",
                backgroundColor: "var(--adm-card)",
                color: isDark ? "var(--adm-gold)" : "var(--adm-accent)",
              }}
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>

            {/* Public Directory Shortcut */}
            <Link
              href="/events"
              aria-label="Live Directory"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: "var(--adm-border)",
                backgroundColor: "var(--adm-card)",
                color: "var(--adm-text)",
              }}
            >
              <span>Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" style={{ color: "var(--adm-accent)" }} aria-hidden="true" />
            </Link>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                className="inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  borderColor: "var(--adm-border)",
                  backgroundColor: "var(--adm-card)",
                  color: "var(--adm-text)",
                }}
              >
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold"
                  style={{
                    backgroundColor: "var(--adm-accent)",
                    color: "var(--adm-accent-contrast)",
                  }}
                >
                  {initials}
                </span>
                <span className="hidden md:inline max-w-[110px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5" style={{ color: "var(--adm-muted)" }} aria-hidden="true" />
              </button>

              {profileOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 rounded-2xl border p-2 shadow-xl z-50"
                  style={{
                    backgroundColor: "var(--adm-card)",
                    borderColor: "var(--adm-border)",
                    color: "var(--adm-text)",
                  }}
                >
                  <div className="border-b px-3 py-2 mb-1" style={{ borderColor: "var(--adm-border)" }}>
                    <p className="truncate text-xs font-bold">{user.name}</p>
                    <p className="truncate text-[11px]" style={{ color: "var(--adm-muted)" }}>
                      {user.email}
                    </p>
                    <span
                      className="mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ backgroundColor: "var(--adm-gold-soft)", color: "var(--adm-gold)" }}
                    >
                      {roleBadgeLabel}
                    </span>
                  </div>
                  {(roleKey === "SUPER_ADMIN" || roleKey === "ADMIN") && (
                    <Link
                      href="/dashboard/settings"
                      onClick={() => setProfileOpen(false)}
                      className="adm-menu-item flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium"
                      style={{ color: "var(--adm-text)" }}
                    >
                      <Settings className="h-3.5 w-3.5" style={{ color: "var(--adm-accent)" }} />
                      Account &amp; Platform Settings
                    </Link>
                  )}
                  <Link
                    href="/my-events"
                    onClick={() => setProfileOpen(false)}
                    className="adm-menu-item flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium"
                    style={{ color: "var(--adm-text)" }}
                  >
                    <UserIcon className="h-3.5 w-3.5" style={{ color: "var(--adm-accent)" }} />
                    My Events &amp; Tickets
                  </Link>
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="adm-menu-item mt-1 flex w-full items-center gap-2 rounded-xl border-t px-3 py-2 text-xs font-semibold cursor-pointer"
                    style={{ borderColor: "var(--adm-border)", color: "var(--adm-text)" }}
                  >
                    <LogOut className="h-3.5 w-3.5" style={{ color: "var(--adm-muted)" }} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
