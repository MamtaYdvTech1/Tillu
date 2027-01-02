"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Trash2, ExternalLink, CheckCircle2, AlertCircle, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface EventItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  bannerImage?: string | null;
  eventType: "VIRTUAL" | "IN_PERSON" | "HYBRID";
  status: string;
  visibility: string;
  capacity: number;
  startDate: string;
  endDate: string;
  venueName: string | null;
  _count: { registrations: number; sessions: number; exhibitors: number; polls: number };
}

const STATUS_OPTIONS = [
  "DRAFT",
  "PUBLISHED",
  "REGISTRATION_OPEN",
  "REGISTRATION_CLOSED",
  "LIVE",
  "COMPLETED",
  "CANCELLED",
];

export default function DashboardEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Create / Edit form state
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [bannerImage, setBannerImage] = useState("/images/solution-hybrid.jpg");
  const [eventType, setEventType] = useState<"HYBRID" | "VIRTUAL" | "IN_PERSON">("HYBRID");
  const [status, setStatus] = useState("REGISTRATION_OPEN");
  const [visibility, setVisibility] = useState("PUBLIC");
  const [venueName, setVenueName] = useState("");
  const [capacity, setCapacity] = useState(500);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function loadEvents() {
    const res = await fetch("/api/events?scope=admin");
    const json = await res.json();
    setEvents(json.events || []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/events?scope=admin")
      .then((r) => r.json())
      .then((json) => {
        if (active) {
          setEvents(json.events || []);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function openNewForm() {
    setEditingId(null);
    setTitle("");
    setSummary("");
    setDescription("");
    setBannerImage("/images/solution-hybrid.jpg");
    setEventType("HYBRID");
    setStatus("REGISTRATION_OPEN");
    setVisibility("PUBLIC");
    setVenueName("");
    setCapacity(500);
    setStartDate("");
    setEndDate("");
    setShowCreate(true);
  }

  function openEditForm(ev: EventItem) {
    setEditingId(ev.id);
    setTitle(ev.title);
    setSummary(ev.summary || "");
    setDescription(ev.description || ev.summary || "");
    setBannerImage(ev.bannerImage || "/images/solution-hybrid.jpg");
    setEventType(ev.eventType);
    setStatus(ev.status);
    setVisibility(ev.visibility || "PUBLIC");
    setVenueName(ev.venueName || "");
    setCapacity(ev.capacity);
    setStartDate(ev.startDate ? ev.startDate.slice(0, 16) : "");
    setEndDate(ev.endDate ? ev.endDate.slice(0, 16) : "");
    setShowCreate(true);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const isEdit = Boolean(editingId);
    const res = await fetch(isEdit ? `/api/events/${editingId}` : "/api/events", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        summary,
        description,
        bannerImage,
        eventType,
        status,
        visibility,
        venueName,
        capacity: Number(capacity),
        startDate,
        endDate,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback({ type: "error", text: json.error || "Failed to save event." });
      return;
    }
    setFeedback({
      type: "success",
      text: isEdit
        ? `Event "${json.event.title}" updated in PostgreSQL.`
        : `Event "${json.event.title}" created in PostgreSQL.`,
    });
    setShowCreate(false);
    setEditingId(null);
    loadEvents();
  }

  async function handleStatusChange(id: string, nextStatus: string) {
    const res = await fetch(`/api/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setFeedback({ type: "success", text: `Event status updated to ${nextStatus}.` });
      loadEvents();
    }
  }

  async function handleDelete(id: string, eventTitle: string) {
    setConfirmDeleteId(null);
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback({ type: "success", text: `Event "${eventTitle}" removed.` });
      loadEvents();
    } else {
      const json = await res.json().catch(() => ({}));
      setFeedback({ type: "error", text: json.error || `Unable to remove "${eventTitle}".` });
    }
  }

  const filtered = events.filter((ev) => {
    const matchesQuery =
      !query ||
      ev.title.toLowerCase().includes(query.toLowerCase()) ||
      (ev.venueName || "").toLowerCase().includes(query.toLowerCase());
    const matchesType = typeFilter === "ALL" || ev.eventType === typeFilter;
    return matchesQuery && matchesType;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Event Management Engine
          </h1>
          <p className="text-sm text-[#5B5866]">
            Create, publish, schedule, and manage Virtual, In-Person, and Hybrid events.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (showCreate ? setShowCreate(false) : openNewForm())}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#20043E] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {showCreate ? "Close Form" : "Create Event"}
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          {feedback.text}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#DFD6EE] bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-[#20043E]">
            {editingId ? "Edit Event Details" : "Create New Event"}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="ev-title" className="block text-xs font-semibold text-[#20043E] mb-1">
                Event Title *
              </label>
              <input
                id="ev-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., European SaaS Expo 2026"
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ev-venue" className="block text-xs font-semibold text-[#20043E] mb-1">
                Venue / Virtual Lobby Name
              </label>
              <input
                id="ev-venue"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="e.g., London Olympia & Tillu Atrium"
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ev-banner" className="block text-xs font-semibold text-[#20043E] mb-1">
                Event Image URL
              </label>
              <input
                id="ev-banner"
                value={bannerImage}
                onChange={(e) => setBannerImage(e.target.value)}
                placeholder="/images/solution-hybrid.jpg"
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="ev-type" className="block text-xs font-semibold text-[#20043E] mb-1">
                Event Type
              </label>
              <select
                id="ev-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value as "HYBRID" | "VIRTUAL" | "IN_PERSON")}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3 py-2 text-sm"
              >
                <option value="HYBRID">Hybrid</option>
                <option value="VIRTUAL">Virtual</option>
                <option value="IN_PERSON">In-Person</option>
              </select>
            </div>
            <div>
              <label htmlFor="ev-status" className="block text-xs font-semibold text-[#20043E] mb-1">
                Status
              </label>
              <select
                id="ev-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3 py-2 text-sm"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ev-vis" className="block text-xs font-semibold text-[#20043E] mb-1">
                Visibility
              </label>
              <select
                id="ev-vis"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3 py-2 text-sm"
              >
                <option value="PUBLIC">Public</option>
                <option value="UNLISTED">Unlisted</option>
                <option value="PRIVATE">Private</option>
              </select>
            </div>
            <div>
              <label htmlFor="ev-cap" className="block text-xs font-semibold text-[#20043E] mb-1">
                Capacity
              </label>
              <input
                id="ev-cap"
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ev-start" className="block text-xs font-semibold text-[#20043E] mb-1">
                Start Date &amp; Time *
              </label>
              <input
                id="ev-start"
                type="datetime-local"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ev-end" className="block text-xs font-semibold text-[#20043E] mb-1">
                End Date &amp; Time *
              </label>
              <input
                id="ev-end"
                type="datetime-local"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ev-summary" className="block text-xs font-semibold text-[#20043E] mb-1">
              Summary *
            </label>
            <input
              id="ev-summary"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Short tagline shown on event cards"
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="ev-desc" className="block text-xs font-semibold text-[#20043E] mb-1">
              Full Description *
            </label>
            <textarea
              id="ev-desc"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed overview, tracks, and virtual venue details..."
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-full border border-[#DFD6EE] px-5 py-2 text-xs font-semibold text-[#351064] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#351064] px-6 py-2 text-xs font-semibold text-white hover:bg-[#20043E] cursor-pointer"
            >
              Save Event
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events by title or venue..."
            aria-label="Search events"
            className="tillu-input w-full min-h-[42px] rounded-xl border border-[#E7E1F0] bg-white pl-10 pr-4 text-sm"
          />
        </div>
        <select
          aria-label="Filter by event type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#E7E1F0] bg-white px-4 text-sm font-medium text-[#20043E]"
        >
          <option value="ALL">All Formats</option>
          <option value="HYBRID">Hybrid</option>
          <option value="VIRTUAL">Virtual</option>
          <option value="IN_PERSON">In-Person</option>
        </select>
      </div>

      {/* Events Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#5B5866]">Loading events from PostgreSQL...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5B5866]">No events match your filters.</div>
        ) : (
          <table className="w-full min-w-[780px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
                <th scope="col" className="px-5 py-3.5">Event</th>
                <th scope="col" className="px-4 py-3.5">Format</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Regs / Cap</th>
                <th scope="col" className="px-4 py-3.5">Start</th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#FBF9FF]">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#20043E]">{ev.title}</p>
                    <p className="text-xs text-[#5B5866]">{ev.venueName || "Online"}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge>{ev.eventType}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      aria-label={`Change status for ${ev.title}`}
                      value={ev.status}
                      onChange={(e) => handleStatusChange(ev.id, e.target.value)}
                      className="rounded-lg border border-[#DFD6EE] bg-white px-2.5 py-1 text-xs font-semibold text-[#351064]"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-[#20043E]">
                    {ev._count.registrations} / {ev.capacity}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                    {formatDateTime(ev.startDate)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(ev)}
                        aria-label={`Edit ${ev.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DFD6EE] px-2.5 py-1 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <Link
                        href={`/events/${ev.slug}/venue`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#DFD6EE] px-2.5 py-1 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF]"
                      >
                        Venue <ExternalLink className="h-3 w-3" />
                      </Link>
                      {confirmDeleteId === ev.id ? (
                        <span className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDelete(ev.id, ev.title)}
                            className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border px-2 py-1 text-[11px] font-semibold adm-btn-outline cursor-pointer"
                          >
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(ev.id)}
                          aria-label={`Delete ${ev.title}`}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
