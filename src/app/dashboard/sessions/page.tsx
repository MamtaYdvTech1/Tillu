"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Radio, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface SessionItem {
  id: string;
  title: string;
  track: string;
  roomName: string;
  startTime: string;
  endTime: string;
  isLive: boolean;
  speakers: Array<{ speaker: { name: string } }>;
  _count: { attendances: number; questions: number };
}

export default function DashboardSessionsPage() {
  const [events, setEvents] = useState<Array<{ id: string; title: string }>>([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState("");
  const [track, setTrack] = useState("Main Stage");
  const [roomName, setRoomName] = useState("Auditorium A");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  async function loadSessions(eventId: string) {
    if (!eventId) return;
    const res = await fetch(`/api/events/${eventId}/sessions`);
    const json = await res.json();
    setSessions(json.sessions || []);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/events?scope=admin")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        const evs = json.events || [];
        setEvents(evs);
        if (evs[0]?.id) {
          setSelectedEventId((prev) => prev || evs[0].id);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;
    let active = true;
    fetch(`/api/events/${selectedEventId}/sessions`)
      .then((r) => r.json())
      .then((json) => {
        if (active) setSessions(json.sessions || []);
      });
    return () => {
      active = false;
    };
  }, [selectedEventId]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEventId) return;
    const res = await fetch(`/api/events/${selectedEventId}/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, track, roomName, startTime, endTime }),
    });
    if (res.ok) {
      setShowAdd(false);
      setTitle("");
      loadSessions(selectedEventId);
    }
  }

  async function toggleLive(sessionId: string, currentLive: boolean) {
    if (!selectedEventId) return;
    await fetch(`/api/events/${selectedEventId}/sessions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, isLive: !currentLive }),
    });
    loadSessions(selectedEventId);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Webinar &amp; Session Schedule
          </h1>
          <p className="text-sm text-[#5B5866]">
            Manage session tracks, live broadcast state, and LiveKit auditorium rooms.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Session
        </button>
      </div>

      <div className="max-w-md">
        <label htmlFor="sess-ev-select" className="block text-xs font-semibold text-[#20043E] mb-1">
          Select Event
        </label>
        <select
          id="sess-ev-select"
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
            <div className="sm:col-span-3">
              <label htmlFor="s-title" className="block text-xs font-semibold mb-1">Session Title *</label>
              <input
                id="s-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="s-track" className="block text-xs font-semibold mb-1">Track</label>
              <input
                id="s-track"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="s-room" className="block text-xs font-semibold mb-1">Room</label>
              <input
                id="s-room"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div />
            <div>
              <label htmlFor="s-start" className="block text-xs font-semibold mb-1">Start *</label>
              <input
                id="s-start"
                type="datetime-local"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="s-end" className="block text-xs font-semibold mb-1">End *</label>
              <input
                id="s-end"
                type="datetime-local"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <button type="submit" className="rounded-full bg-[#351064] px-6 py-2 text-xs font-semibold text-white cursor-pointer">
            Create Session
          </button>
        </form>
      )}

      <div className="space-y-3">
        {sessions.length === 0 ? (
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-8 text-center text-sm text-[#5B5866]">
            No sessions scheduled for this event yet.
          </div>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#E7E1F0] bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={s.isLive ? "green" : "purple"}>
                    {s.isLive ? "LIVE NOW" : s.track}
                  </Badge>
                  <span className="text-xs text-[#5B5866]">{s.roomName}</span>
                </div>
                <h2 className="mt-2 font-heading text-base font-bold text-[#20043E]">
                  {s.title}
                </h2>
                <p className="mt-1 text-xs text-[#5B5866]">
                  {formatDateTime(s.startTime)} — {s._count.attendances} attendees · {s._count.questions} Q&amp;A
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLive(s.id, s.isLive)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer ${
                    s.isLive
                      ? "bg-red-600 text-white"
                      : "bg-[#F5ECFF] text-[#351064]"
                  }`}
                >
                  <Radio className="h-3.5 w-3.5" />
                  {s.isLive ? "End Live" : "Go Live"}
                </button>
                <Link
                  href={`/sessions/${s.id}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-4 py-2 text-xs font-semibold text-[#351064] hover:bg-[#F8F7FA]"
                >
                  Open Room <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
