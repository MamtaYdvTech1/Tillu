import { redirect } from "next/navigation";
import { CheckCircle2, AlertTriangle, Database, ShieldCheck, Server } from "lucide-react";
import { auth } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/auth/permissions";
import { prisma } from "@/lib/db/prisma";
import { validateServerEnv } from "@/lib/env";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

async function pingDatabase() {
  const started = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { dbConnected: true, dbLatencyMs: Date.now() - started };
  } catch {
    return { dbConnected: false, dbLatencyMs: null };
  }
}

export default async function DashboardHealthPage() {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) {
    redirect("/dashboard");
  }

  const { dbConnected, dbLatencyMs } = await pingDatabase();

  const envReport = validateServerEnv();

  const integrations = [
    { name: "PostgreSQL Database", ok: dbConnected, detail: dbConnected ? `Connected (${dbLatencyMs} ms)` : "Unreachable" },
    { name: "Auth.js Secret", ok: envReport.integrations.authSecret, detail: envReport.integrations.authSecret ? "Configured" : "Set AUTH_SECRET" },
    { name: "Stripe Billing", ok: envReport.integrations.stripe && envReport.integrations.stripeWebhook, detail: envReport.integrations.stripe ? (envReport.integrations.stripeWebhook ? "Connected (with webhook)" : "Missing webhook secret") : "Not configured" },
    { name: "LiveKit Streaming", ok: envReport.integrations.livekit, detail: envReport.integrations.livekit ? "Connected" : "Not configured" },
    { name: "Email (Resend / SMTP)", ok: envReport.integrations.email, detail: envReport.integrations.email ? "Connected" : "Not configured" },
    { name: "S3 Object Storage", ok: envReport.integrations.s3, detail: envReport.integrations.s3 ? "Connected" : "Not configured" },
    { name: "Google reCAPTCHA v3", ok: envReport.integrations.recaptcha, detail: envReport.integrations.recaptcha ? "Connected" : "Not configured" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Integrations &amp; System Health</h1>
        <p className="mt-1 text-sm text-[#5B5866]">
          Live server-side verification of database connectivity, environment readiness, and external provider configuration. No secret values are ever exposed.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E7E1F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">Database Status</p>
            <Database className="h-4 w-4 adm-accent" aria-hidden="true" />
          </div>
          <p className="mt-3 font-heading text-2xl font-bold">{dbConnected ? "Healthy" : "Degraded"}</p>
          <p className="mt-1 text-xs text-[#5B5866]">
            {dbLatencyMs !== null ? `Ping latency: ${dbLatencyMs} ms` : "Check DATABASE_URL"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7E1F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">Environment</p>
            <Server className="h-4 w-4 adm-accent" aria-hidden="true" />
          </div>
          <p className="mt-3 font-heading text-2xl font-bold uppercase">{envReport.environment}</p>
          <p className="mt-1 text-xs text-[#5B5866]">Node {process.version}</p>
        </div>

        <div className="rounded-2xl border border-[#E7E1F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B5866]">Validation Status</p>
            <ShieldCheck className="h-4 w-4 adm-accent" aria-hidden="true" />
          </div>
          <p className="mt-3 font-heading text-2xl font-bold">{envReport.valid ? "Valid" : "Action Needed"}</p>
          <p className="mt-1 text-xs text-[#5B5866]">{envReport.warnings.length} warning(s)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {integrations.map((item) => (
          <div key={item.name} className="rounded-2xl border border-[#E7E1F0] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold">{item.name}</p>
              {item.ok ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              )}
            </div>
            <div className="mt-2">
              <Badge variant={item.ok ? "green" : "yellow"}>{item.ok ? "Connected" : "Not Configured"}</Badge>
            </div>
            <p className="mt-2 text-xs text-[#5B5866]">{item.detail}</p>
          </div>
        ))}
      </div>

      {(envReport.errors.length > 0 || envReport.warnings.length > 0) && (
        <div className="rounded-2xl border border-[#E7E1F0] bg-white p-5 space-y-2">
          <h2 className="font-heading text-base font-bold">Configuration Notes</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs text-[#5B5866]">
            {envReport.errors.map((e) => (
              <li key={e} className="text-red-700 font-medium">{e}</li>
            ))}
            {envReport.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
