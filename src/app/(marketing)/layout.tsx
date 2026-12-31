import { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { GlobalCosmicCanvas } from "@/components/motion/MotionPrimitives";
import { AnalyticsTracker } from "@/components/analytics/AnalyticsTracker";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="tillu-theme-shell relative flex min-h-screen flex-col bg-[#09051A]">
      <AnalyticsTracker />
      <GlobalCosmicCanvas />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter />
        <BackToTopButton />
      </div>
    </div>
  );
}
