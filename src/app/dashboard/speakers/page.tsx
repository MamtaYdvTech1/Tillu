"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

interface SpeakerItem {
  id: string;
  name: string;
  title: string;
  company: string | null;
  bio: string | null;
}

export default function DashboardSpeakersPage() {
  const [events, setEvents] = useState<Array<{ id: string; title: string }>>([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [speakers, setSpeakers] = useState<SpeakerItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    fetch("/api/events?scope=admin")
      .then((r) => r.json())
      .then((json) => {
        const evs = json.events || [];
        setEvents(evs);
        if (evs[0]?.id) setSelectedEventId(evs[0].id);
      });
  }, []);

  async function loadSpeakers(evId: string) {
    if (!evId) return;
    const res = await fetch(`/api/events/${evId}/speakers`);
    const json = await res.json();
    setSpeakers(json.speakers || []);
  }

  useEffect(() => {
    if (!selectedEventId) return;
    let active = true;
    fetch(`/api/events/${selectedEventId}/speakers`)
      .then((r) => r.json())
      .then((json) => {
        if (active) setSpeakers(json.speakers || []);
      });
    return () => {
      active = false;
    };
  }, [selectedEventId]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEventId) return;
    const res = await fetch(`/api/events/${selectedEventId}/speakers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, title, company, bio }),
    });
    if (res.ok) {
      setShowAdd(false);
      setName("");
      setTitle("");
      setCompany("");
      setBio("");
      loadSpeakers(selectedEventId);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Speakers Roster
          </h1>
          <p className="text-sm text-[#5B5866]">
            Manage keynote and track speakers across your events.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Speaker
        </button>
      </div>

      <div className="max-w-md">
        <label htmlFor="sp-ev-sel" className="block text-xs font-semibold mb-1">Select Event</label>
        <select
          id="sp-ev-sel"
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="tillu-input w-full rounded-xl border border-[#DFD6EE] bg-white px-3.5 py-2.5 text-sm"
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>{ev.title}</option>
          ))}
        </select>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="rounded-2xl border border-[#DFD6EE] bg-white p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="spk-name" className="block text-xs font-semibold mb-1">Speaker Name *</label>
              <input
                id="spk-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="spk-title" className="block text-xs font-semibold mb-1">Title *</label>
              <input
                id="spk-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="spk-co" className="block text-xs font-semibold mb-1">Company</label>
              <input
                id="spk-co"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="spk-bio" className="block text-xs font-semibold mb-1">Biography</label>
            <textarea
              id="spk-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-full bg-[#351064] px-6 py-2 text-xs font-semibold text-white cursor-pointer">
            Save Speaker
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {speakers.map((s) => (
          <div key={s.id} className="rounded-2xl border border-[#E7E1F0] bg-white p-5 shadow-xs">
            <h2 className="font-heading text-base font-bold text-[#20043E]">{s.name}</h2>
            <p className="text-xs font-semibold text-[#351064]">
              {s.title}{s.company ? ` · ${s.company}` : ""}
            </p>
            {s.bio && <p className="mt-2 text-xs text-[#5B5866] leading-relaxed">{s.bio}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
