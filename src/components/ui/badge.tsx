import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "purple" | "yellow" | "green" | "gray" | "red";
  className?: string;
}

const variants = {
  purple: "bg-[#EAD5FF]/60 text-[#351064] border-[#351064]/15",
  yellow: "bg-[#FFF3C4] text-[#7A5200] border-[#FFC400]/40",
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  gray: "bg-slate-100 text-slate-700 border-slate-200",
  red: "bg-red-50 text-red-700 border-red-200",
};

export function Badge({ children, variant = "purple", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
