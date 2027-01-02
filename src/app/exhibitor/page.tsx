import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/permissions";
import { RoleName } from "@prisma/client";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ExhibitorWorkspaceClient } from "@/components/exhibitor/ExhibitorWorkspaceClient";

export const dynamic = "force-dynamic";

export default async function ExhibitorWorkspacePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/exhibitor");
  }

  const allowed =
    isAdminRole(session.user.role) || session.user.role === RoleName.EXHIBITOR;
  if (!allowed) {
    redirect("/my-events");
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Exhibitor",
        email: session.user.email || "",
        role: session.user.role,
        roleLabel: session.user.roleLabel || session.user.role,
      }}
    >
      <ExhibitorWorkspaceClient />
    </DashboardShell>
  );
}
