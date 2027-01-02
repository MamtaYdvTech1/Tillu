import { redirect } from "next/navigation";

const VALID_DASHBOARD_SUBROUTES = new Set([
  "administrators",
  "attendees",
  "audit-logs",
  "blog",
  "demo-requests",
  "events",
  "exhibitors",
  "finance",
  "health",
  "media",
  "messages",
  "networking",
  "newsletter",
  "notifications",
  "organizations",
  "organizers",
  "pages",
  "polls",
  "registrations",
  "reports",
  "roles",
  "security",
  "sessions",
  "settings",
  "speakers",
  "sponsors",
  "users",
]);

export default async function AdminSubrouteRedirectPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const first = slug[0]?.toLowerCase() || "";
  if (VALID_DASHBOARD_SUBROUTES.has(first)) {
    redirect(`/dashboard/${first}`);
  }
  redirect("/dashboard");
}
