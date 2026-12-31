"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Globe, Save, ExternalLink, CheckCircle2, AlertCircle } from "lucide-react";

interface PageMetaRow {
  path: string;
  label: string;
  title: string;
  description: string;
  ogImage: string;
}

export default function DashboardPagesSeoPage() {
  const [pages, setPages] = useState<PageMetaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setPages(json.pageMetadata || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function updateField(idx: number, key: keyof PageMetaRow, value: string) {
    setPages((prev) => prev.map((p, i) => (i === idx ? { ...p, [key]: value } : p)));
  }

  async function saveAll(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "page_metadata", value: pages }),
    });
    setSaving(false);
    if (res.ok) {
      setFeedback({
        type: "success",
        text: "All website page SEO metadata saved cleanly to PostgreSQL.",
      });
    } else {
      setFeedback({ type: "error", text: "Unable to save page metadata." });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Website Pages &amp; SEO Metadata
          </h1>
          <p className="text-sm text-[#5B5866]">
            Manage SEO meta titles, descriptions, and social OpenGraph sharing images for public Tillu routes.
          </p>
        </div>
        <button
          type="button"
          disabled={saving || loading}
          onClick={saveAll}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save All Page SEO"}
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-emerald-300 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertCircle className="h-4 w-4" />
          ) : (
            <CheckCircle2 className="h-4 w-4" />
          )}
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-36 animate-pulse rounded-2xl border border-[#E7E1F0] bg-white"
            />
          ))}
        </div>
      ) : (
        <form onSubmit={saveAll} className="space-y-4">
          {pages.map((page, idx) => (
            <div
              key={page.path}
              className="rounded-2xl border border-[#E7E1F0] bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5ECFF] text-[#351064]">
                    <Globe className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-heading text-base font-bold text-[#20043E]">
                      {page.label}
                    </h2>
                    <p className="font-mono text-xs text-[#5B5866]">{page.path}</p>
                  </div>
                </div>
                <Link
                  href={page.path}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-3 py-1 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF]"
                >
                  Open Live Page <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor={`pg-t-${idx}`} className="block text-xs font-semibold mb-1">
                    Meta Title
                  </label>
                  <input
                    id={`pg-t-${idx}`}
                    value={page.title}
                    onChange={(e) => updateField(idx, "title", e.target.value)}
                    className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor={`pg-og-${idx}`} className="block text-xs font-semibold mb-1">
                    Social Sharing Image (OG URL)
                  </label>
                  <input
                    id={`pg-og-${idx}`}
                    value={page.ogImage}
                    onChange={(e) => updateField(idx, "ogImage", e.target.value)}
                    className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor={`pg-d-${idx}`} className="block text-xs font-semibold mb-1">
                  Meta Description
                </label>
                <textarea
                  id={`pg-d-${idx}`}
                  rows={2}
                  value={page.description}
                  onChange={(e) => updateField(idx, "description", e.target.value)}
                  className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs sm:text-sm"
                />
              </div>
            </div>
          ))}
        </form>
      )}
    </div>
  );
}
