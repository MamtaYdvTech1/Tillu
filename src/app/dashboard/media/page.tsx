"use client";

import { useEffect, useState } from "react";
import { Upload, AlertTriangle, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AssetRow {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  category: string;
}

export default function DashboardMediaPage() {
  const [assets, setAssets] = useState<AssetRow[]>([]);
  const [configured, setConfigured] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const res = await fetch("/api/media");
    const json = await res.json();
    setAssets(json.assets || []);
    setConfigured(Boolean(json.storage?.configured));
  }

  useEffect(() => {
    let active = true;
    fetch("/api/media")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setAssets(json.assets || []);
        setConfigured(Boolean(json.storage?.configured));
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    const formData = new FormData(e.currentTarget);
    setUploading(true);
    try {
      const res = await fetch("/api/media", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error || "Upload failed");
      } else {
        setMessage("Uploaded asset to S3-compatible object storage.");
        e.currentTarget.reset();
        load();
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/media?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#20043E]">
          Media Library (S3 Object Storage)
        </h1>
        <p className="text-sm text-[#5B5866]">
          Upload validated event banners, exhibitor logos, and PDF brochures to S3-compatible storage.
        </p>
      </div>

      {!configured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <p className="font-semibold">S3 Object Storage Not Configured</p>
            <p className="text-xs mt-1 text-amber-800">
              Set <code className="bg-amber-100 px-1 rounded">S3_BUCKET</code>,{" "}
              <code className="bg-amber-100 px-1 rounded">S3_REGION</code>,{" "}
              <code className="bg-amber-100 px-1 rounded">S3_ACCESS_KEY_ID</code>, and{" "}
              <code className="bg-amber-100 px-1 rounded">S3_SECRET_ACCESS_KEY</code> (supports AWS S3, Cloudflare R2, or MinIO) to enable live file uploads.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleUpload} className="rounded-2xl border border-[#E7E1F0] bg-white p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="media-file" className="block text-xs font-semibold mb-1">
              File (JPEG, PNG, WebP, SVG, PDF · max 10 MB)
            </label>
            <input
              id="media-file"
              name="file"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp,image/svg+xml,application/pdf"
              className="w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[#F5ECFF] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-[#351064]"
            />
          </div>
          <div>
            <label htmlFor="media-cat" className="block text-xs font-semibold mb-1">Category</label>
            <select
              id="media-cat"
              name="category"
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3 py-2 text-sm"
            >
              <option value="banners">Event Banners</option>
              <option value="exhibitors">Exhibitor Logos</option>
              <option value="brochures">PDF Brochures</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-6 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload to S3"}
        </button>

        {message && (
          <p role="status" className="text-xs font-medium text-[#351064]">
            {message}
          </p>
        )}
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-[#E7E1F0] bg-white p-8 text-center text-sm text-[#5B5866]">
            No uploaded media assets yet. Built-in venue imagery resides in <code className="bg-[#F8F7FA] px-1.5 py-0.5 rounded">/public/images</code>.
          </div>
        ) : (
          assets.map((a) => (
            <div key={a.id} className="rounded-2xl border border-[#E7E1F0] bg-white p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#20043E] truncate">{a.originalName}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-[#5B5866]">
                  <Badge>{a.category}</Badge>
                  <span>{Math.round(a.sizeBytes / 1024)} KB</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(a.id)}
                aria-label={`Delete ${a.originalName}`}
                className="rounded-lg border border-red-200 p-2 text-red-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
