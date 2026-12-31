import Link from "next/link";
import { ArrowLeft, Compass, LayoutDashboard } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main
        id="main-content"
        className="tillu-cosmic-section relative isolate flex flex-1 items-center justify-center overflow-hidden px-4 py-20"
      >
        <div
          aria-hidden="true"
          className="tillu-fine-grid pointer-events-none absolute inset-0 opacity-95 [mask-image:radial-gradient(ellipse_90%_86%_at_50%_45%,black_46%,transparent_100%)]"
        />
        <div className="tillu-glass-panel relative z-10 w-full max-w-xl rounded-3xl p-8 sm:p-12 text-center">
          <span className="tillu-eyebrow-badge inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold tracking-wider uppercase">
            <span className="font-mono-label font-bold">404</span>
            <span className="tillu-eyebrow-label">Page Not Found</span>
          </span>
          <h1 className="mt-5 font-heading text-3xl sm:text-4xl font-bold tracking-tight">
            We couldn&apos;t find that page
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed">
            The link may have moved or is no longer active. Jump back to the homepage, browse Tillu event solutions, or open the Admin Control Center.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="tillu-shimmer-btn btn-champagne-gold inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold text-[#08091F]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
            <Link
              href="/solutions"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D8B978]/35 bg-[#210B42]/85 px-5 py-2.5 text-sm font-semibold text-[#F7F4FC] transition-colors hover:bg-[#32105E]"
            >
              <Compass className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
              Solutions
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D8B978]/35 bg-[#210B42]/85 px-5 py-2.5 text-sm font-semibold text-[#F7F4FC] transition-colors hover:bg-[#32105E]"
            >
              <LayoutDashboard className="h-4 w-4 text-[#D8B978]" aria-hidden="true" />
              Admin Control Center
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
