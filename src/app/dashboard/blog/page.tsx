"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  ExternalLink,
  Pencil,
  Search,
  CheckCircle2,
  AlertCircle,
  EyeOff,
  Eye,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BlogRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  category: string;
  seoTitle: string | null;
  metaDescription: string | null;
  isPublished: boolean;
  publishedAt: string | null;
}

const IMAGE_PRESETS = [
  "/images/blog/online-events-tips.jpg",
  "/images/blog/london-virtual-exhibitions.jpg",
  "/images/blog/hybrid-trade-shows.jpg",
  "/images/solution-hybrid.jpg",
  "/images/solution-virtual.jpg",
];

export default function DashboardBlogPage() {
  const [posts, setPosts] = useState<BlogRow[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Event Strategy");
  const [coverImage, setCoverImage] = useState("/images/blog/online-events-tips.jpg");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  async function load(search = q, status = statusFilter) {
    const params = new URLSearchParams({ scope: "admin" });
    if (search.trim()) params.set("q", search.trim());
    if (status !== "ALL") params.set("status", status);
    const res = await fetch(`/api/blog?${params.toString()}`);
    const json = await res.json();
    setPosts(json.posts || []);
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ scope: "admin" });
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    fetch(`/api/blog?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (active) setPosts(json.posts || []);
      });
    return () => {
      active = false;
    };
  }, [q, statusFilter]);

  function openCreate() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("Event Strategy");
    setCoverImage("/images/blog/online-events-tips.jpg");
    setExcerpt("");
    setContent("");
    setSeoTitle("");
    setMetaDescription("");
    setIsPublished(true);
    setShowForm(true);
  }

  function openEdit(post: BlogRow) {
    setEditingId(post.id);
    setTitle(post.title);
    setSlug(post.slug);
    setCategory(post.category);
    setCoverImage(post.coverImage || "/images/blog/online-events-tips.jpg");
    setExcerpt(post.excerpt);
    setContent(post.content);
    setSeoTitle(post.seoTitle || "");
    setMetaDescription(post.metaDescription || "");
    setIsPublished(post.isPublished);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const method = editingId ? "PATCH" : "POST";
    const payload = {
      ...(editingId ? { id: editingId } : {}),
      title,
      slug: slug || undefined,
      category,
      coverImage,
      excerpt,
      content,
      seoTitle: seoTitle || null,
      metaDescription: metaDescription || null,
      isPublished,
    };

    const res = await fetch("/api/blog", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: json.error || "Unable to save article." });
      return;
    }

    setFeedback({
      type: "success",
      text: editingId ? `Updated "${json.post.title}".` : `Created "${json.post.title}".`,
    });
    setShowForm(false);
    setEditingId(null);
    load();
  }

  async function togglePublish(post: BlogRow) {
    const res = await fetch("/api/blog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, isPublished: !post.isPublished }),
    });
    if (res.ok) {
      setFeedback({
        type: "success",
        text: !post.isPublished ? `Published "${post.title}".` : `Moved "${post.title}" to Draft.`,
      });
      load();
    }
  }

  async function confirmDelete(id: string) {
    const res = await fetch(`/api/blog?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback({ type: "success", text: "Article deleted from blog catalog." });
      setConfirmDeleteId(null);
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Blog &amp; SEO Content Management
          </h1>
          <p className="text-sm text-[#5B5866]">
            Create, edit, draft/publish articles with custom slugs, featured images, and SEO metadata.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> New Article
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#E7E1F0] bg-white p-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search articles by title, slug, or excerpt..."
            className="w-full rounded-xl border border-[#DFD6EE] pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <div className="flex gap-2">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? "bg-[#351064] text-white"
                  : "border border-[#DFD6EE] bg-[#F8F7FA] text-[#351064]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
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

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#DFD6EE] bg-white p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[#20043E]">
              {editingId ? "Edit Blog Article" : "Publish New Blog Article"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-semibold text-[#5B5866] hover:underline cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bl-title" className="block text-xs font-semibold mb-1">
                Article Title *
              </label>
              <input
                id="bl-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bl-slug" className="block text-xs font-semibold mb-1">
                URL Slug (optional)
              </label>
              <input
                id="bl-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated-from-title"
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bl-cat" className="block text-xs font-semibold mb-1">
                Category
              </label>
              <input
                id="bl-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bl-img" className="block text-xs font-semibold mb-1">
                Featured Image URL
              </label>
              <input
                id="bl-img"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCoverImage(preset)}
                    className="rounded border border-[#DFD6EE] px-2 py-0.5 text-[10px] font-medium text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                  >
                    {preset.split("/").pop()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="bl-ex" className="block text-xs font-semibold mb-1">
              Excerpt *
            </label>
            <input
              id="bl-ex"
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="bl-body" className="block text-xs font-semibold mb-1">
              Article Content *
            </label>
            <textarea
              id="bl-body"
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#EFEBF5] pt-4">
            <div>
              <label htmlFor="bl-seo-t" className="block text-xs font-semibold mb-1">
                SEO Title
              </label>
              <input
                id="bl-seo-t"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Custom search result title"
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bl-seo-d" className="block text-xs font-semibold mb-1">
                Meta Description
              </label>
              <input
                id="bl-seo-d"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Concise 140-160 character SEO summary"
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Publish immediately on /blog
            </label>
            <button
              type="submit"
              className="rounded-full bg-[#351064] px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
            >
              {editingId ? "Save Changes" : "Create Article"}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {posts.length === 0 ? (
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-10 text-center text-sm text-[#5B5866]">
            No articles match your current filter.
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#E7E1F0] bg-white p-5 shadow-xs"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{post.category}</Badge>
                  <Badge variant={post.isPublished ? "green" : "gray"}>
                    {post.isPublished ? "Published" : "Draft"}
                  </Badge>
                  <span className="font-mono text-[11px] text-[#5B5866]">/{post.slug}</span>
                </div>
                <h2 className="mt-2 font-heading text-base font-bold text-[#20043E]">
                  {post.title}
                </h2>
                {post.seoTitle && (
                  <p className="mt-1 text-[11px] text-[#5B5866]">SEO: {post.seoTitle}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-3 py-1.5 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePublish(post)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-3 py-1.5 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                >
                  {post.isPublished ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Unpublish
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Publish
                    </>
                  )}
                </button>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-3 py-1.5 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF]"
                >
                  View <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                {confirmDeleteId === post.id ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => confirmDelete(post.id)}
                      className="rounded-full bg-red-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-full border border-[#DFD6EE] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={`Delete ${post.title}`}
                    onClick={() => setConfirmDeleteId(post.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
