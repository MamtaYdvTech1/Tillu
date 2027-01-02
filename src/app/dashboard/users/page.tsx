import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminRole, isSuperAdmin } from "@/lib/auth/permissions";
import { UserDirectoryClient } from "@/components/dashboard/UserDirectoryClient";

export const dynamic = "force-dynamic";

export default async function DashboardUsersPage() {
  const session = await auth();
  if (!session?.user || !isAdminRole(session.user.role)) {
    redirect("/dashboard");
  }

  return (
    <UserDirectoryClient
      title="Admin User & Role-Based Access Control"
      description="Create authorized accounts, assign server-enforced roles, suspend/restore users, run bulk actions, and export CSV."
      defaultCreateRole="ATTENDEE"
      isSuperAdmin={isSuperAdmin(session.user.role)}
    />
  );
}
