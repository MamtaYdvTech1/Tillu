"use client";

import { useEffect, useState } from "react";
import { Plus, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PollRow {
  id: string;
  question: string;
  status: "OPEN" | "CLOSED" | "DRAFT";
  event: { id: string; title: string };
  options: Array<{ id: string; text: string; _count: { votes: number } }>;
  _count: { votes: number };
}

export default function DashboardPollsPage() {
  const [polls, setPolls] = useState<PollRow[]>([]);
  const [events, setEvents] = useState<Array<{ id: string; title: string }>>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [eventId, setEventId] = useState("");
  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("Option A\nOption B\nOption C");

  async function load() {
    const [pRes, eRes] = await Promise.all([
      fetch("/api/polls"),
      fetch("/api/events?scope=admin"),
    ]);
    const pJson = await pRes.json();
    const eJson = await eRes.json();
    setPolls(pJson.polls || []);
    setEvents(eJson.events || []);
    if (!eventId && eJson.events?.[0]?.id) setEventId(eJson.events[0].id);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/polls").then((r) => r.json()),
      fetch("/api/events?scope=admin").then((r) => r.json()),
    ]).then(([pJson, eJson]) => {
      if (!active) return;
      setPolls(pJson.polls || []);
      setEvents(eJson.events || []);
      if (eJson.events?.[0]?.id) setEventId((prev) => prev || eJson.events[0].id);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const options = optionsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const res = await fetch("/api/polls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, question, options }),
    });
    if (res.ok) {
      setShowAdd(false);
      setQuestion("");
      load();
    }
  }

  async function togglePoll(poll: PollRow) {
    const nextStatus = poll.status === "OPEN" ? "CLOSED" : "OPEN";
    await fetch("/api/polls", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: poll.id, status: nextStatus }),
    });
    load();
  }

  function exportPollCsv(poll: PollRow) {
    const rows = [
      ["Question", `"${poll.question.replace(/"/g, '""')}"`],
      ["Status", poll.status],
      ["Option", "Votes"],
      ...poll.options.map((o) => [`"${o.text.replace(/"/g, '""')}"`, String(o._count.votes)]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `poll-${poll.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Live Polls &amp; Audience Voting
          </h1>
          <p className="text-sm text-[#5B5866]">
            Create real-time WebSocket polls, open or close voting, and export verified results.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Create Poll
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="rounded-2xl border border-[#DFD6EE] bg-white p-6 space-y-4">
          <div>
            <label htmlFor="pl-ev" className="block text-xs font-semibold mb-1">Event</label>
            <select
              id="pl-ev"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3 py-2 text-sm"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pl-q" className="block text-xs font-semibold mb-1">Poll Question *</label>
            <input
              id="pl-q"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="pl-opts" className="block text-xs font-semibold mb-1">
              Options (one per line, 2–8 options)
            </label>
            <textarea
              id="pl-opts"
              rows={4}
              value={optionsText}
              onChange={(e) => setOptionsText(e.target.value)}
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-full bg-[#351064] px-6 py-2 text-xs font-semibold text-white cursor-pointer">
            Launch Poll
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {polls.map((poll) => {
          const total = Math.max(1, poll._count.votes);
          return (
            <div key={poll.id} className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#5B5866]">{poll.event.title}</span>
                  <h2 className="mt-1 font-heading text-base font-bold text-[#20043E]">
                    {poll.question}
                  </h2>
                </div>
                <Badge variant={poll.status === "OPEN" ? "green" : "gray"}>
                  {poll.status}
                </Badge>
              </div>

              <div className="mt-4 space-y-2.5">
                {poll.options.map((opt) => {
                  const pct = poll._count.votes > 0 ? Math.round((opt._count.votes / total) * 100) : 0;
                  return (
                    <div key={opt.id} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="font-medium text-[#20043E]">{opt.text}</span>
                        <span className="text-[#5B5866]">{opt._count.votes} ({pct}%)</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F2ECF9]">
                        <div
                          className="h-2 rounded-full bg-[#351064]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EFEBF5] pt-4 text-xs">
                <span className="font-semibold text-[#5B5866]">Total votes: {poll._count.votes}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => exportPollCsv(poll)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DFD6EE] px-3 py-1.5 font-semibold text-[#351064] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" /> CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePoll(poll)}
                    className="rounded-lg bg-[#351064] px-3 py-1.5 font-semibold text-white cursor-pointer"
                  >
                    {poll.status === "OPEN" ? "Close Poll" : "Re-open Poll"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
