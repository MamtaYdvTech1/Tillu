import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/auth/permissions";
import { UserDirectoryClient } from "@/components/dashboard/UserDirectoryClient";

export const dynamic = "force-dynamic";

export default async function DashboardAdministratorsPage() {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    redirect("/dashboard");
  }

  return (
    <UserDirectoryClient
      title="Administrator Management"
      description="Exclusive Super Admin console for creating, auditing, suspending, revoking sessions, and removing Admin & Super Admin accounts."
      roleGroup="admins"
      defaultCreateRole="ADMIN"
      isSuperAdmin={true}
    />
  );
}
