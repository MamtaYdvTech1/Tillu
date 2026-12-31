import Link from "next/link";
import { ReactNode } from "react";
import { TilluLogo } from "@/components/layout/TilluLogo";
import { GlobalCosmicCanvas } from "@/components/motion/MotionPrimitives";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="tillu-theme-shell relative isolate min-h-screen flex flex-col bg-[#09051A]">
      <GlobalCosmicCanvas />
      <header className="relative z-10 border-b border-[#C9A7FF]/25 bg-[#160326]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Tillu Home">
            <TilluLogo light />
          </Link>
          <Link
            href="/events"
            className="text-sm font-semibold text-[#F3D58A] hover:text-[#FFC400] transition-colors"
          >
            Browse Events
          </Link>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  );
}
