import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

export default async function OrganizationsGuardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/organizations");
  if (!isAdminRole(user.role.name)) redirect("/dashboard");
  return children;
}
