import { redirect } from "next/navigation";

const VALID_DASHBOARD_SUBROUTES = new Set([
  "attendees",
  "audit-logs",
  "blog",
  "demo-requests",
  "events",
  "exhibitors",
  "media",
  "messages",
  "networking",
  "newsletter",
  "pages",
  "polls",
  "registrations",
  "reports",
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
