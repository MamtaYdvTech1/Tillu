"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Save } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

interface PricingPlan {
  id: string;
  slug: string;
  name: string;
  deploymentType: "HOSTED" | "SELF_MANAGED";
  priceAmount: string;
  currency: string;
  billingPeriod: string;
}

interface IntegrationInfo {
  email: { configured: boolean; provider: string };
  stripe: { configured: boolean; webhookConfigured: boolean };
  livekit: { configured: boolean };
  s3: { configured: boolean };
}

interface SiteSettingsState {
  siteName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  ukAddress: string;
  indiaAddress: string;
  linkedinUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultTheme: string;
  notifyOnEnquiry: boolean;
  notifyOnNewsletter: boolean;
  enforceStrongPasswords: boolean;
  maintenanceMode?: boolean;
  sessionTimeoutHours: number;
}

export default function DashboardSettingsPage() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationInfo | null>(null);
  const [siteConfig, setSiteConfig] = useState<SiteSettingsState | null>(null);
  const [editingPrice, setEditingPrice] = useState<Record<string, string>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);

  async function load() {
    const [pRes, sRes] = await Promise.all([fetch("/api/pricing"), fetch("/api/settings")]);
    const pJson = await pRes.json();
    const sJson = await sRes.json();
    setPlans(pJson.plans || []);
    setIntegrations(sJson.integrations || null);
    if (sJson.siteConfig) setSiteConfig(sJson.siteConfig);
    const prices: Record<string, string> = {};
    for (const pl of pJson.plans || []) {
      prices[pl.id] = pl.priceAmount;
    }
    setEditingPrice(prices);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/pricing").then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json()),
    ]).then(([pJson, sJson]) => {
      if (!active) return;
      setPlans(pJson.plans || []);
      setIntegrations(sJson.integrations || null);
      if (sJson.siteConfig) setSiteConfig(sJson.siteConfig);
      const prices: Record<string, string> = {};
      for (const pl of pJson.plans || []) {
        prices[pl.id] = pl.priceAmount;
      }
      setEditingPrice(prices);
    });
    return () => {
      active = false;
    };
  }, []);

  async function savePlanPrice(planId: string) {
    setSavedNotice(null);
    const res = await fetch("/api/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: planId, priceAmount: Number(editingPrice[planId]) }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      setSavedNotice("Pricing plan updated in PostgreSQL and live on /pricing.");
      load();
    } else {
      setSavedNotice(json.error || "Unable to update pricing plan.");
    }
  }

  async function saveSiteConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!siteConfig) return;
    setSavingConfig(true);
    setSavedNotice(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "site_config", value: siteConfig }),
    });
    const json = await res.json().catch(() => ({}));
    setSavingConfig(false);
    if (res.ok) {
      setSavedNotice("Website, contact, social, SEO & security settings saved cleanly to PostgreSQL.");
    } else {
      setSavedNotice(json.error || "Unable to save settings.");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#20043E]">
          System Settings, Branding, Pricing &amp; Integrations
        </h1>
        <p className="text-sm text-[#5B5866]">
          Manage website identity, office contacts, SEO defaults, theme/notification/security controls, pricing tiers, and provider health.
        </p>
      </div>

      {savedNotice && (
        <p role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-700">
          {savedNotice}
        </p>
      )}

      {/* Website & Company Settings */}
      {siteConfig && (
        <form
          onSubmit={saveSiteConfig}
          className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-bold text-[#20043E]">
              Website Identity, Contact &amp; SEO Settings
            </h2>
            <button
              type="submit"
              disabled={savingConfig}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {savingConfig ? "Saving..." : "Save System Settings"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="st-name" className="block text-xs font-semibold mb-1">Website Name</label>
              <input
                id="st-name"
                value={siteConfig.siteName}
                onChange={(e) => setSiteConfig({ ...siteConfig, siteName: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-email" className="block text-xs font-semibold mb-1">Contact Email</label>
              <input
                id="st-email"
                value={siteConfig.supportEmail}
                onChange={(e) => setSiteConfig({ ...siteConfig, supportEmail: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-phone" className="block text-xs font-semibold mb-1">Contact Phone</label>
              <input
                id="st-phone"
                value={siteConfig.supportPhone}
                onChange={(e) => setSiteConfig({ ...siteConfig, supportPhone: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="st-tag" className="block text-xs font-semibold mb-1">Platform Tagline</label>
              <input
                id="st-tag"
                value={siteConfig.tagline}
                onChange={(e) => setSiteConfig({ ...siteConfig, tagline: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-uk" className="block text-xs font-semibold mb-1">UK Office Address</label>
              <input
                id="st-uk"
                value={siteConfig.ukAddress}
                onChange={(e) => setSiteConfig({ ...siteConfig, ukAddress: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-1 lg:col-span-2">
              <label htmlFor="st-in" className="block text-xs font-semibold mb-1">India Office Address</label>
              <input
                id="st-in"
                value={siteConfig.indiaAddress}
                onChange={(e) => setSiteConfig({ ...siteConfig, indiaAddress: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#EFEBF5] pt-4">
            <div>
              <label htmlFor="st-li" className="block text-xs font-semibold mb-1">LinkedIn URL</label>
              <input
                id="st-li"
                value={siteConfig.linkedinUrl}
                onChange={(e) => setSiteConfig({ ...siteConfig, linkedinUrl: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-tw" className="block text-xs font-semibold mb-1">X / Twitter URL</label>
              <input
                id="st-tw"
                value={siteConfig.twitterUrl}
                onChange={(e) => setSiteConfig({ ...siteConfig, twitterUrl: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-yt" className="block text-xs font-semibold mb-1">YouTube URL</label>
              <input
                id="st-yt"
                value={siteConfig.youtubeUrl}
                onChange={(e) => setSiteConfig({ ...siteConfig, youtubeUrl: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 border-t border-[#EFEBF5] pt-4">
            <div>
              <label htmlFor="st-seot" className="block text-xs font-semibold mb-1">Default SEO Title</label>
              <input
                id="st-seot"
                value={siteConfig.defaultSeoTitle}
                onChange={(e) => setSiteConfig({ ...siteConfig, defaultSeoTitle: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="st-theme" className="block text-xs font-semibold mb-1">Default UI Theme</label>
              <select
                id="st-theme"
                value={siteConfig.defaultTheme}
                onChange={(e) => setSiteConfig({ ...siteConfig, defaultTheme: e.target.value })}
                className="w-full rounded-xl border border-[#DFD6EE] bg-white px-3 py-2 text-sm font-semibold"
              >
                <option value="light">Light Mode (Pearl &amp; Royal Purple)</option>
                <option value="dark">Dark Mode (Midnight Indigo &amp; Gold)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="st-seod" className="block text-xs font-semibold mb-1">Default SEO Description</label>
              <textarea
                id="st-seod"
                rows={2}
                value={siteConfig.defaultSeoDescription}
                onChange={(e) =>
                  setSiteConfig({ ...siteConfig, defaultSeoDescription: e.target.value })
                }
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 border-t border-[#EFEBF5] pt-4 text-xs font-semibold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={siteConfig.notifyOnEnquiry}
                onChange={(e) =>
                  setSiteConfig({ ...siteConfig, notifyOnEnquiry: e.target.checked })
                }
              />
              Notify Admins on Contact Enquiries
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={siteConfig.notifyOnNewsletter}
                onChange={(e) =>
                  setSiteConfig({ ...siteConfig, notifyOnNewsletter: e.target.checked })
                }
              />
              Notify Admins on Newsletter Subscriptions
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={siteConfig.enforceStrongPasswords}
                onChange={(e) =>
                  setSiteConfig({ ...siteConfig, enforceStrongPasswords: e.target.checked })
                }
              />
              Enforce Strong Password Policy
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(siteConfig.maintenanceMode)}
                onChange={(e) =>
                  setSiteConfig({ ...siteConfig, maintenanceMode: e.target.checked })
                }
              />
              Maintenance Mode (Policy Flag)
            </label>
          </div>
        </form>
      )}

      {/* Integration Status Cards */}
      {integrations && (
        <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
          <h2 className="font-heading text-lg font-bold text-[#20043E]">
            External Provider Integration Health
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: "Email (Resend / SMTP)",
                ok: integrations.email.configured,
                detail: integrations.email.configured
                  ? `Provider: ${integrations.email.provider}`
                  : "Set RESEND_API_KEY or SMTP_*",
              },
              {
                name: "Stripe Billing",
                ok: integrations.stripe.configured && integrations.stripe.webhookConfigured,
                detail: integrations.stripe.configured
                  ? "Live Checkout active"
                  : "Set STRIPE_SECRET_KEY & STRIPE_WEBHOOK_SECRET",
              },
              {
                name: "LiveKit Streaming",
                ok: integrations.livekit.configured,
                detail: integrations.livekit.configured
                  ? "LiveKit token server active"
                  : "Set LIVEKIT_API_KEY, SECRET & URL",
              },
              {
                name: "S3 Object Storage",
                ok: integrations.s3.configured,
                detail: integrations.s3.configured
                  ? "S3 bucket connected"
                  : "Set S3_BUCKET, REGION & keys",
              },
            ].map((item) => (
              <div key={item.name} className="rounded-xl border border-[#EFEBF5] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#20043E]">{item.name}</p>
                  {item.ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#5B5866]">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Admin-Configurable Pricing Plans */}
      <section className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
        <h2 className="font-heading text-lg font-bold text-[#20043E]">
          Configurable Pricing Plans
        </h2>
        <p className="mt-1 text-xs text-[#5B5866]">
          Update Hosted by Tillu and Self Managed tier pricing directly in PostgreSQL.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="py-3 pr-4">Deployment</th>
                <th scope="col" className="py-3 pr-4">Tier</th>
                <th scope="col" className="py-3 pr-4">Current Price</th>
                <th scope="col" className="py-3 pr-4">New Price (GBP)</th>
                <th scope="col" className="py-3 text-right">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {plans.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4">
                    <Badge>{p.deploymentType === "HOSTED" ? "Hosted by Tillu" : "Self Managed"}</Badge>
                  </td>
                  <td className="py-3 pr-4 font-semibold text-[#20043E]">{p.name}</td>
                  <td className="py-3 pr-4">{formatCurrency(p.priceAmount, p.currency)}</td>
                  <td className="py-3 pr-4">
                    <input
                      type="number"
                      step="0.01"
                      aria-label={`Price for ${p.deploymentType} ${p.name}`}
                      value={editingPrice[p.id] ?? p.priceAmount}
                      onChange={(e) =>
                        setEditingPrice((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      className="w-32 rounded-lg border border-[#DFD6EE] px-2.5 py-1 text-xs"
                    />
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => savePlanPrice(p.id)}
                      className="rounded-lg bg-[#351064] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#20043E] cursor-pointer"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
