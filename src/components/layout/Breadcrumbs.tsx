import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  tone = "light",
}: {
  items: BreadcrumbItem[];
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";
  return (
    <nav
      aria-label="Breadcrumb"
      className={`mb-4 flex flex-wrap items-center gap-1.5 text-xs ${isDark ? "text-[#C9A7FF]" : "text-[#5B5866]"}`}
    >
      <Link
        href="/"
        className={`font-medium transition-colors ${isDark ? "hover:text-[#F3D58A]" : "hover:text-[#351064]"}`}
      >
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <ChevronRight
            className={`h-3.5 w-3.5 ${isDark ? "text-[#C9A7FF]/70" : "text-[#A197B5]"}`}
            aria-hidden="true"
          />
          {item.href ? (
            <Link
              href={item.href}
              className={`font-medium transition-colors ${isDark ? "hover:text-[#F3D58A]" : "hover:text-[#351064]"}`}
            >
              {item.label}
            </Link>
          ) : (
            <span
              className={`font-semibold ${isDark ? "tillu-breadcrumb-current" : "text-[#351064]"}`}
              aria-current="page"
            >
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
