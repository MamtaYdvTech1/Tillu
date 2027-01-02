import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

export default async function RolesGuardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/dashboard/roles");
  if (!isSuperAdmin(user.role.name)) redirect("/dashboard");
  return children;
}
