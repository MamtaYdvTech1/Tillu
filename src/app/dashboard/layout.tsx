import { redirect } from "next/navigation";
import { ReactNode } from "react";
import { auth } from "@/lib/auth";
import { canManageEvents } from "@/lib/auth/permissions";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (!canManageEvents(session.user.role)) {
    redirect("/my-events");
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Admin",
        email: session.user.email || "",
        role: session.user.role,
        roleLabel: session.user.roleLabel || session.user.role,
      }}
    >
      {children}
    </DashboardShell>
  );
}
