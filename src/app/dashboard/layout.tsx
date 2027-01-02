import { redirect } from "next/navigation";
import { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import { canManageEvents } from "@/lib/auth/permissions";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (!canManageEvents(user.role.name)) {
    redirect("/my-events");
  }

  return (
    <DashboardShell
      user={{
        name: user.name || "Admin",
        email: user.email || "",
        role: user.role.name,
        roleLabel: user.role.label || user.role.name,
      }}
    >
      {children}
    </DashboardShell>
  );
}
