"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { io } from "socket.io-client";
import { UserPlus, Check, X, Send, Video, Search } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface ProfileRow {
  id: string;
  headline: string | null;
  interests: string[];
  user: {
    id: string;
    name: string;
    company: string | null;
    jobTitle: string | null;
  };
}

interface ConnectionRow {
  id: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  requesterId: string;
  addresseeId: string;
  requester: { id: string; name: string; company: string | null };
  addressee: { id: string; name: string; company: string | null };
}

interface MessageRow {
  id: string;
  senderId: string;
  recipientId: string;
  body: string;
  createdAt: string;
  sender: { id: string; name: string };
}

interface MeetingRow {
  id: string;
  title: string;
  scheduledAt: string;
  status: string;
  requester: { id: string; name: string };
  recipient: { id: string; name: string };
}

export default function NetworkingPage() {
  const { data: session, status } = useSession();
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [connections, setConnections] = useState<ConnectionRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [meetings, setMeetings] = useState<MeetingRow[]>([]);
  const [query, setQuery] = useState("");
  const [activePeerId, setActivePeerId] = useState<string>("");
  const [chatBody, setChatBody] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  async function loadAll(q = "") {
    const [netRes, meetRes] = await Promise.all([
      fetch(`/api/networking${q ? `?q=${encodeURIComponent(q)}` : ""}`),
      fetch("/api/meetings"),
    ]);
    if (netRes.ok) {
      const netJson = await netRes.json();
      setProfiles(netJson.profiles || []);
      setConnections(netJson.connections || []);
      if (!activePeerId && netJson.profiles?.[0]?.user?.id) {
        setActivePeerId(netJson.profiles[0].user.id);
      }
    }
    if (meetRes.ok) {
      const mJson = await meetRes.json();
      setMeetings(mJson.meetings || []);
    }
  }

  async function loadThread(peerId: string) {
    if (!peerId) return;
    const res = await fetch(`/api/messages?peerId=${peerId}`);
    if (res.ok) {
      const json = await res.json();
      setMessages(json.messages || []);
    }
  }

  useEffect(() => {
    if (status !== "authenticated") return;
    let active = true;
    Promise.all([
      fetch("/api/networking").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/meetings").then((r) => (r.ok ? r.json() : null)),
    ]).then(([netJson, mJson]) => {
      if (!active) return;
      if (netJson) {
        setProfiles(netJson.profiles || []);
        setConnections(netJson.connections || []);
        if (netJson.profiles?.[0]?.user?.id) {
          setActivePeerId((prev) => prev || netJson.profiles[0].user.id);
        }
      }
      if (mJson) {
        setMeetings(mJson.meetings || []);
      }
    });
    return () => {
      active = false;
    };
  }, [status]);

  useEffect(() => {
    if (!activePeerId) return;
    let active = true;
    fetch(`/api/messages?peerId=${activePeerId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && json) setMessages(json.messages || []);
      });
    return () => {
      active = false;
    };
  }, [activePeerId]);

  useEffect(() => {
    if (!session?.user?.id) return;
    const socket = io({ path: "/socket.io" });
    socket.emit("join:user", session.user.id);
    socket.on("message:new", (msg: MessageRow) => {
      setMessages((prev) => [...prev, msg]);
    });
    return () => {
      socket.disconnect();
    };
  }, [session?.user?.id]);

  async function connectUser(addresseeId: string) {
    setNotice(null);
    const res = await fetch("/api/networking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addresseeId }),
    });
    const json = await res.json();
    setNotice(res.ok ? "Connection request sent!" : json.error);
    loadAll(query);
  }

  async function respondConnection(connectionId: string, nextStatus: "ACCEPTED" | "REJECTED") {
    await fetch("/api/networking", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connectionId, status: nextStatus }),
    });
    loadAll(query);
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activePeerId || !chatBody.trim()) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId: activePeerId, body: chatBody }),
    });
    if (res.ok) {
      setChatBody("");
      loadThread(activePeerId);
    }
  }

  async function scheduleMeeting(e: React.FormEvent) {
    e.preventDefault();
    if (!activePeerId || !meetingTitle || !meetingDate) return;
    const res = await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipientId: activePeerId,
        title: meetingTitle,
        scheduledAt: meetingDate,
      }),
    });
    if (res.ok) {
      setMeetingTitle("");
      setMeetingDate("");
      setNotice("1-to-1 meeting request scheduled!");
      loadAll(query);
    }
  }

  async function launchVideoMeeting(meetingId: string) {
    const res = await fetch("/api/meetings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meetingId, getVideoToken: true }),
    });
    const json = await res.json();
    if (json.livekit?.configured) {
      setNotice(`LiveKit room ready (${json.livekit.wsUrl}) — signed participant token issued.`);
    } else {
      setNotice(
        json.livekit?.reason ||
          "LiveKit 1-to-1 video requires LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and NEXT_PUBLIC_LIVEKIT_URL."
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FA]">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#20043E]">
              Networking &amp; Matchmaking Hub
            </h1>
            <p className="text-sm text-[#5B5866]">
              Discover attendees, manage connections, chat in real time, and schedule 1-to-1 video meetings.
            </p>
          </div>
        </div>

        {status === "unauthenticated" ? (
          <div className="rounded-2xl border border-[#E7E1F0] bg-white p-10 text-center space-y-4">
            <p className="text-sm text-[#5B5866]">Sign in to search the attendee directory and send messages.</p>
            <Link
              href="/login?callbackUrl=/networking"
              className="inline-flex rounded-full bg-[#351064] px-6 py-2.5 text-sm font-semibold text-white"
            >
              Sign In
            </Link>
          </div>
        ) : (
          <>
            {notice && (
              <p role="status" className="rounded-xl bg-[#F5ECFF] border border-[#EAD5FF] px-4 py-2.5 text-xs font-semibold text-[#351064]">
                {notice}
              </p>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Directory & Connections */}
              <div className="lg:col-span-7 space-y-6">
                <div className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => {
                          setQuery(e.target.value);
                          loadAll(e.target.value);
                        }}
                        placeholder="Search attendees by name, company, or role..."
                        className="tillu-input w-full min-h-[42px] rounded-xl border border-[#DFD6EE] pl-10 pr-4 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {profiles.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#EFEBF5] p-4"
                      >
                        <div>
                          <p className="font-heading text-base font-bold text-[#20043E]">
                            {p.user.name}
                          </p>
                          <p className="text-xs text-[#5B5866]">
                            {p.user.jobTitle || ""} {p.user.company ? `· ${p.user.company}` : ""}
                          </p>
                          {p.headline && (
                            <p className="mt-1 text-xs text-[#3B3744]">{p.headline}</p>
                          )}
                          <div className="mt-2 flex flex-wrap gap-1">
                            {p.interests.slice(0, 4).map((tag) => (
                              <Badge key={tag}>{tag}</Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => connectUser(p.user.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#351064] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                          >
                            <UserPlus className="h-3.5 w-3.5" /> Connect
                          </button>
                          <button
                            type="button"
                            onClick={() => setActivePeerId(p.user.id)}
                            className="rounded-full border border-[#DFD6EE] px-3.5 py-2 text-xs font-semibold text-[#351064] cursor-pointer"
                          >
                            Message / Meet
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Connections Requests */}
                <div className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs space-y-3">
                  <h2 className="font-heading text-lg font-bold text-[#20043E]">
                    My Connections
                  </h2>
                  {connections.length === 0 ? (
                    <p className="text-xs text-[#5B5866]">No connections yet.</p>
                  ) : (
                    connections.map((c) => {
                      const isIncomingPending =
                        c.status === "PENDING" && c.addresseeId === session?.user?.id;
                      const peer =
                        c.requesterId === session?.user?.id ? c.addressee : c.requester;
                      return (
                        <div
                          key={c.id}
                          className="flex items-center justify-between rounded-xl border border-[#EFEBF5] p-3.5 text-sm"
                        >
                          <div>
                            <p className="font-semibold text-[#20043E]">{peer.name}</p>
                            <p className="text-xs text-[#5B5866]">{peer.company || ""}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {isIncomingPending ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => respondConnection(c.id, "ACCEPTED")}
                                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" /> Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => respondConnection(c.id, "REJECTED")}
                                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" /> Decline
                                </button>
                              </>
                            ) : (
                              <Badge variant={c.status === "ACCEPTED" ? "green" : "yellow"}>
                                {c.status}
                              </Badge>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Real-time Messaging + 1-to-1 Meetings */}
              <div className="lg:col-span-5 space-y-6">
                <div className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs flex flex-col">
                  <h2 className="font-heading text-lg font-bold text-[#20043E]">
                    Private Chat
                  </h2>
                  <p className="text-xs text-[#5B5866]">
                    {activePeerId
                      ? `Chatting with ${
                          profiles.find((p) => p.user.id === activePeerId)?.user.name || "Attendee"
                        }`
                      : "Select an attendee to start messaging"}
                  </p>

                  <div className="mt-4 h-64 overflow-y-auto space-y-2.5 rounded-xl bg-[#F8F7FA] p-3.5">
                    {messages.length === 0 ? (
                      <p className="text-xs text-[#5B5866]">No messages in this thread yet.</p>
                    ) : (
                      messages.map((m) => {
                        const isMe = m.senderId === session?.user?.id;
                        return (
                          <div
                            key={m.id}
                            className={`max-w-[85%] rounded-xl px-3.5 py-2 text-xs ${
                              isMe
                                ? "ml-auto bg-[#351064] text-white"
                                : "bg-white border border-[#E7E1F0] text-[#20043E]"
                            }`}
                          >
                            <p className="font-semibold opacity-80">{m.sender.name}</p>
                            <p className="mt-0.5">{m.body}</p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={sendMessage} className="mt-3 flex gap-2">
                    <input
                      value={chatBody}
                      onChange={(e) => setChatBody(e.target.value)}
                      placeholder="Write a private message..."
                      className="tillu-input flex-1 rounded-xl border border-[#DFD6EE] px-3.5 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      aria-label="Send private message"
                      className="rounded-xl bg-[#351064] px-4 text-white hover:bg-[#20043E] cursor-pointer"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </div>

                {/* 1-to-1 Video Meetings */}
                <div className="rounded-2xl border border-[#E7E1F0] bg-white p-6 shadow-xs space-y-4">
                  <h2 className="font-heading text-lg font-bold text-[#20043E]">
                    1-to-1 Video Meetings
                  </h2>
                  <form onSubmit={scheduleMeeting} className="space-y-2.5">
                    <input
                      required
                      value={meetingTitle}
                      onChange={(e) => setMeetingTitle(e.target.value)}
                      placeholder="Meeting topic (e.g., Partnership Intro)"
                      className="tillu-input w-full rounded-xl border border-[#DFD6EE] px-3.5 py-2 text-sm"
                    />
                    <input
                      required
                      type="datetime-local"
                      value={meetingDate}
                      onChange={(e) => setMeetingDate(e.target.value)}
                      className="tillu-input w-full rounded-xl border border-[#DFD6EE] px-3.5 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full min-h-[40px] rounded-full bg-[#FFC400] px-4 text-xs font-bold text-[#20043E] cursor-pointer"
                    >
                      Schedule 1-to-1 Meeting
                    </button>
                  </form>

                  <div className="space-y-2 pt-2">
                    {meetings.map((m) => (
                      <div key={m.id} className="rounded-xl border border-[#EFEBF5] p-3 text-xs flex items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-[#20043E]">{m.title}</p>
                          <p className="text-[#5B5866]">{formatDateTime(m.scheduledAt)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => launchVideoMeeting(m.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#351064] px-3 py-1.5 font-semibold text-white cursor-pointer"
                        >
                          <Video className="h-3 w-3" /> Video
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
