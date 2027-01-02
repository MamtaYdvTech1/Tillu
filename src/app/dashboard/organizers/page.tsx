import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminRole, isSuperAdmin } from "@/lib/auth/permissions";
import { UserDirectoryClient } from "@/components/dashboard/UserDirectoryClient";

export const dynamic = "force-dynamic";

export default async function DashboardOrganizersPage() {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    redirect("/dashboard");
  }

  return (
    <UserDirectoryClient
      title="Event Organizers"
      description="Manage event producer accounts, track assigned event counts, and control access status."
      roleGroup="organizers"
      defaultCreateRole="EVENT_ORGANIZER"
      isSuperAdmin={isSuperAdmin(session.user.role)}
    />
  );
}
