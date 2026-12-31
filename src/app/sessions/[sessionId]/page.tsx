"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import { Video, ThumbsUp, Star, AlertTriangle, Send, ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Badge } from "@/components/ui/badge";

interface QuestionRow {
  id: string;
  question: string;
  upvotes: number;
  isAnswered: boolean;
  user: { id: string; name: string };
}

interface SessionData {
  id: string;
  title: string;
  description: string | null;
  track: string;
  roomName: string;
  isLive: boolean;
  event: { id: string; title: string };
  speakers: Array<{ speaker: { name: string; title: string; company: string | null } }>;
  questions: QuestionRow[];
  _count: { attendances: number };
}

interface LiveKitInfo {
  configured: boolean;
  wsUrl: string | null;
  tokenAvailable: boolean;
  token: string | null;
  reason: string | null;
}

export default function LiveSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const [data, setData] = useState<SessionData | null>(null);
  const [livekit, setLivekit] = useState<LiveKitInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [questionText, setQuestionText] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/sessions/${sessionId}/live`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Unable to load live session.");
          return;
        }
        setData(json.session);
        setLivekit(json.livekit);
        // Record session attendance
        fetch(`/api/sessions/${sessionId}/live`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "JOIN" }),
        }).catch(() => {});
      })
      .catch(() => setError("Network error loading session."));
  }, [sessionId]);

  useEffect(() => {
    const socket = io({ path: "/socket.io" });
    socket.emit("join:session", sessionId);

    socket.on("qa:new", (q: QuestionRow) => {
      setData((prev) =>
        prev ? { ...prev, questions: [q, ...prev.questions] } : prev
      );
    });
    socket.on("qa:updated", (q: QuestionRow) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              questions: prev.questions.map((item) => (item.id === q.id ? q : item)),
            }
          : prev
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [sessionId]);

  async function askQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!questionText.trim()) return;
    const res = await fetch(`/api/sessions/${sessionId}/live`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "QUESTION", question: questionText }),
    });
    if (res.ok) {
      setQuestionText("");
    }
  }

  async function upvoteQuestion(questionId: string) {
    await fetch(`/api/sessions/${sessionId}/live`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UPVOTE", questionId }),
    });
  }

  async function submitFeedback(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/sessions/${sessionId}/live`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "FEEDBACK", rating, comment }),
    });
    if (res.ok) {
      setFeedbackNotice("Thank you! Your session feedback has been recorded.");
      setComment("");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FA]">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#351064] hover:underline mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Events
        </Link>

        {error ? (
          <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center space-y-4">
            <AlertTriangle className="mx-auto h-8 w-8 text-amber-600" />
            <h1 className="font-heading text-xl font-bold text-[#20043E]">
              Session Access Notice
            </h1>
            <p className="text-sm text-[#5B5866]">{error}</p>
            <div className="flex justify-center gap-3">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent(`/sessions/${sessionId}`)}`}
                className="rounded-full bg-[#351064] px-6 py-2.5 text-xs font-semibold text-white"
              >
                Sign In
              </Link>
              <Link
                href="/events"
                className="rounded-full border border-[#DFD6EE] px-6 py-2.5 text-xs font-semibold text-[#351064]"
              >
                Browse Events
              </Link>
            </div>
          </div>
        ) : !data ? (
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-12 text-center text-sm text-[#5B5866]">
            Loading live session room...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Video Stage + Info */}
            <div className="lg:col-span-8 space-y-6">
              <div className="overflow-hidden rounded-3xl border border-[#DFD6EE] bg-[#16032C] text-white shadow-md">
                {livekit?.configured && livekit.token ? (
                  <div className="p-8 text-center space-y-3">
                    <Badge variant="green">LiveKit Stream Connected</Badge>
                    <h2 className="font-heading text-xl font-bold">
                      Room Ready: {data.roomName}
                    </h2>
                    <p className="text-xs text-[#D8CBEF]">
                      LiveKit WebSocket URL: <code>{livekit.wsUrl}</code> · Signed Participant JWT issued.
                    </p>
                  </div>
                ) : (
                  <div className="p-8 sm:p-12 text-center space-y-4">
                    <Video className="mx-auto h-10 w-10 text-[#FFC400]" />
                    <Badge variant="yellow">LiveKit Streaming Setup Required</Badge>
                    <h2 className="font-heading text-xl font-bold">
                      Live Webinar Broadcast Integration
                    </h2>
                    <p className="mx-auto max-w-lg text-sm text-[#D8CBEF]">
                      Tillu uses LiveKit for real-time low-latency webinar streaming (never simulated video).
                      Configure <code className="bg-white/10 px-1.5 py-0.5 rounded">LIVEKIT_API_KEY</code>,{" "}
                      <code className="bg-white/10 px-1.5 py-0.5 rounded">LIVEKIT_API_SECRET</code>, and{" "}
                      <code className="bg-white/10 px-1.5 py-0.5 rounded">NEXT_PUBLIC_LIVEKIT_URL</code> in{" "}
                      <code className="bg-white/10 px-1.5 py-0.5 rounded">.env</code> to activate live video feeds.
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E7E1F0] bg-white p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={data.isLive ? "green" : "purple"}>
                    {data.isLive ? "LIVE SESSION" : data.track}
                  </Badge>
                  <span className="text-xs text-[#5B5866]">
                    {data.roomName} · {data._count.attendances} tracked participants
                  </span>
                </div>
                <h1 className="mt-3 font-heading text-2xl font-bold text-[#20043E]">
                  {data.title}
                </h1>
                {data.description && (
                  <p className="mt-2 text-sm text-[#5B5866] leading-relaxed">
                    {data.description}
                  </p>
                )}
                {data.speakers.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {data.speakers.map((s, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-[#F5ECFF] px-3.5 py-1 text-xs font-semibold text-[#351064]"
                      >
                        {s.speaker.name} — {s.speaker.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Session Feedback */}
              <form
                onSubmit={submitFeedback}
                className="rounded-2xl border border-[#E7E1F0] bg-white p-6 space-y-4"
              >
                <h2 className="font-heading text-lg font-bold text-[#20043E] flex items-center gap-2">
                  <Star className="h-5 w-5 text-[#FFC400]" /> Session Feedback
                </h2>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        rating >= n
                          ? "bg-[#FFC400] text-[#20043E]"
                          : "bg-[#F8F7FA] text-[#5B5866]"
                      }`}
                    >
                      {n} ★
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share takeaways or speaker feedback..."
                  className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Submit Feedback
                </button>
                {feedbackNotice && (
                  <p role="status" className="text-xs font-semibold text-emerald-700">
                    {feedbackNotice}
                  </p>
                )}
              </form>
            </div>

            {/* Live Q&A Sidebar */}
            <aside className="lg:col-span-4 rounded-2xl border border-[#E7E1F0] bg-white p-6 flex flex-col">
              <h2 className="font-heading text-lg font-bold text-[#20043E]">
                Live Q&amp;A
              </h2>
              <form onSubmit={askQuestion} className="mt-3 flex gap-2">
                <label htmlFor="qa-input" className="visually-hidden">
                  Ask a question
                </label>
                <input
                  id="qa-input"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="Ask the speakers..."
                  className="tillu-input flex-1 rounded-xl border border-[#D9D0E8] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  aria-label="Submit question"
                  className="rounded-xl bg-[#351064] px-3.5 text-white hover:bg-[#20043E] cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-5 space-y-3 flex-1 overflow-y-auto max-h-[500px]">
                {data.questions.length === 0 ? (
                  <p className="text-xs text-[#5B5866]">No questions yet—be the first to ask!</p>
                ) : (
                  data.questions.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[#EFEBF5] bg-[#F8F7FA] p-3.5 space-y-2"
                    >
                      <p className="text-xs font-semibold text-[#351064]">{q.user.name}</p>
                      <p className="text-sm text-[#20043E]">{q.question}</p>
                      <button
                        type="button"
                        onClick={() => upvoteQuestion(q.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DFD6EE] px-2.5 py-1 text-xs font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                      >
                        <ThumbsUp className="h-3 w-3" /> {q.upvotes}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
