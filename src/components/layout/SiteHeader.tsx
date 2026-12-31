"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, LayoutDashboard, CalendarCheck, Sun, Moon } from "lucide-react";
import { MAIN_NAV, REQUEST_DEMO_URL } from "@/config/site";
import { TilluLogo } from "./TilluLogo";
import { cn } from "@/lib/utils";
import { MagneticButton, ScrollProgressBar } from "@/components/motion/MotionPrimitives";
import { useTheme } from "./ThemeProvider";

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const isLight = theme === "light";

  const isAdminOrOrg =
    session?.user?.role &&
    ["SUPER_ADMIN", "ADMIN", "EVENT_ORGANIZER"].includes(session.user.role);

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "tillu-site-header sticky top-0 z-40 w-full backdrop-blur-xl transition-colors duration-300",
        isLight
          ? "border-b border-[#E5DCEC] bg-gradient-to-r from-[#F7F4FC]/95 via-[#EEE8F8]/95 to-[#F7F4FC]/95 shadow-[0_8px_28px_rgba(33,17,55,0.06)]"
          : "glass-nav"
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D8B978]/45 to-transparent"
      />
      <ScrollProgressBar />
      <div className="mx-auto flex h-16 md:h-[82px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
          <Link
            href="/"
            aria-label="TillU Home"
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] rounded-lg"
          >
            <TilluLogo light={!isLight} />
          </Link>
        </motion.div>

        {/* Desktop horizontal navigation + Theme Toggle + Request Demo */}
        <div className="hidden lg:flex h-full items-center gap-4 xl:gap-6">
          <nav aria-label="Primary" className="flex h-full items-stretch gap-1">
            {MAIN_NAV.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group relative inline-flex h-full items-center px-3.5 xl:px-4 text-[13px] tracking-wider uppercase transition-all duration-200",
                    isLight
                      ? isActive
                        ? "bg-[#EEE8F8] px-5 font-bold text-[#54238A]"
                        : "font-semibold text-[#655B75] hover:-translate-y-0.5 hover:bg-[#EEE8F8]/70 hover:text-[#211137]"
                      : isActive
                        ? "bg-[#32105E]/75 px-5 font-bold text-[#D8B978] shadow-[0_0_20px_rgba(112,65,190,0.22)]"
                        : "font-medium text-[#F7F4FC] hover:-translate-y-0.5 hover:bg-[#32105E]/45 hover:text-[#F0DCA9]"
                  )}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="site-header-active-underline"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r from-[#8060C9] via-[#D8B978] to-[#F0DCA9]"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-3 right-3 h-[2px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#8060C9] via-[#D8B978] to-[#F0DCA9] transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 pl-1">
            <div
              role="group"
              aria-label="Theme switcher"
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full border p-1 transition-colors duration-200",
                isLight
                  ? "border-[#E5DCEC] bg-[#FFFFFF] shadow-xs"
                  : "border-[#D8B978]/30 bg-[#10102D]/90 shadow-[0_0_16px_rgba(112,65,190,0.22)]"
              )}
            >
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-label="Switch to light mode"
                aria-pressed={isLight}
                title="Light Mode"
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]",
                  isLight
                    ? "bg-gradient-to-br from-[#F0DCA9] via-[#D8B978] to-[#AA874B] text-[#08091F] shadow-xs"
                    : "text-[#B8B6C8] hover:text-[#F0DCA9]"
                )}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-label="Switch to dark mode"
                aria-pressed={!isLight}
                title="Dark Mode"
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]",
                  !isLight
                    ? "bg-gradient-to-br from-[#8060C9] via-[#54238A] to-[#210B42] text-[#F0DCA9] shadow-xs"
                    : "text-[#655B75] hover:text-[#54238A]"
                )}
              >
                <Moon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {session?.user && (
              <MagneticButton strength={4} hoverScale={1.03}>
                <Link
                  href={isAdminOrOrg ? "/dashboard" : "/my-events"}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors",
                    isLight
                      ? "bg-[#54238A] text-[#F7F4FC] hover:bg-[#32105E]"
                      : "text-[#D8B978] bg-[#210B42] border border-[#D8B978]/25 hover:bg-[#32105E]"
                  )}
                >
                  {isAdminOrOrg ? (
                    <>
                      <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                      Dashboard
                    </>
                  ) : (
                    <>
                      <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      My Events
                    </>
                  )}
                </Link>
              </MagneticButton>
            )}
            <MagneticButton strength={6} hoverScale={1.04}>
              <a
                href={REQUEST_DEMO_URL}
                className="tillu-shimmer-btn btn-champagne-gold inline-flex min-h-[46px] items-center justify-center rounded-full px-7 py-2.5 text-sm font-bold text-[#08091F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091F]"
              >
                Request Demo
              </a>
            </MagneticButton>
          </div>
        </div>

        {/* Mobile/Tablet Theme Toggle + Hamburger Button */}
        <div className="lg:hidden flex items-center gap-2">
          <div
            role="group"
            aria-label="Theme switcher"
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full border p-0.5 transition-colors",
              isLight
                ? "border-[#E5DCEC] bg-white"
                : "border-[#D8B978]/30 bg-[#10102D]/90"
            )}
          >
            <button
              type="button"
              onClick={() => setTheme("light")}
              aria-label="Switch to light mode"
              aria-pressed={isLight}
              title="Light Mode"
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all cursor-pointer",
                isLight
                  ? "bg-gradient-to-br from-[#F0DCA9] to-[#D8B978] text-[#08091F]"
                  : "text-[#B8B6C8]"
              )}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              aria-label="Switch to dark mode"
              aria-pressed={!isLight}
              title="Dark Mode"
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full transition-all cursor-pointer",
                !isLight
                  ? "bg-gradient-to-br from-[#8060C9] to-[#32105E] text-[#F0DCA9]"
                  : "text-[#655B75]"
              )}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B978]",
              isLight
                ? "text-[#211137] hover:bg-[#EEE8F8]"
                : "text-[#D8B978] hover:bg-[#32105E]/70"
            )}
            aria-expanded={mobileOpen}
            aria-controls="mobile-primary-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-primary-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "lg:hidden overflow-hidden border-t px-4 pb-6 pt-4 shadow-lg",
              isLight
                ? "border-[#E5DCEC] bg-[#F7F4FC]/98"
                : "border-[#D8B978]/20 bg-[#08091F]"
            )}
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {MAIN_NAV.map((item, idx) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0.7, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-[44px] items-center rounded-xl px-3.5 text-xs font-semibold tracking-wider uppercase transition-all duration-200",
                        isLight
                          ? isActive
                            ? "bg-[#54238A] font-bold text-[#F7F4FC]"
                            : "text-[#211137] hover:translate-x-1 hover:bg-[#EEE8F8]"
                          : isActive
                            ? "bg-[#32105E] font-bold text-[#D8B978] shadow-[0_0_16px_rgba(112,65,190,0.28)]"
                            : "text-[#F7F4FC] hover:translate-x-1 hover:bg-[#210B42] hover:text-[#F0DCA9]"
                      )}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
              <Link
                href="/events"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex min-h-[44px] items-center rounded-xl px-3.5 text-xs font-semibold tracking-wider uppercase transition-all duration-200",
                  isLight
                    ? "text-[#211137] hover:translate-x-1 hover:bg-[#EEE8F8]"
                    : "text-[#F7F4FC] hover:translate-x-1 hover:bg-[#210B42] hover:text-[#F0DCA9]"
                )}
              >
                Live Events
              </Link>
            </nav>

            <div
              className={cn(
                "mt-4 flex flex-col gap-2.5 border-t pt-4",
                isLight ? "border-[#E5DCEC]" : "border-[#D8B978]/20"
              )}
            >
              {session?.user ? (
                <Link
                  href={isAdminOrOrg ? "/dashboard" : "/my-events"}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-semibold",
                    isLight ? "bg-[#54238A] text-[#F7F4FC]" : "bg-[#32105E] text-[#D8B978]"
                  )}
                >
                  {isAdminOrOrg ? "Go to Dashboard" : "My Events"}
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center justify-center rounded-full border px-5 text-sm font-semibold",
                    isLight
                      ? "border-[#54238A]/35 text-[#211137] hover:bg-[#EEE8F8]"
                      : "border-[#D8B978]/35 text-[#F7F4FC] hover:bg-[#210B42]"
                  )}
                >
                  Sign In / Register
                </Link>
              )}
              <a
                href={REQUEST_DEMO_URL}
                onClick={() => setMobileOpen(false)}
                className="tillu-shimmer-btn btn-champagne-gold flex min-h-[44px] items-center justify-center rounded-full px-5 text-sm font-bold text-[#08091F]"
              >
                Request Demo
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
