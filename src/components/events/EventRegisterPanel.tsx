"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { CheckCircle2, AlertCircle, Ticket } from "lucide-react";

interface CustomField {
  key: string;
  label: string;
  type: "text" | "select";
  options?: string[];
  required?: boolean;
}

export function EventRegisterPanel({
  eventId,
  eventSlug,
  eventType,
  customFields,
  existingRegistration,
}: {
  eventId: string;
  eventSlug: string;
  eventType: "VIRTUAL" | "IN_PERSON" | "HYBRID";
  customFields: CustomField[];
  existingRegistration: {
    id: string;
    registrationCode: string;
    status: string;
    ticketNumber?: string;
    qrDataUrl?: string | null;
  } | null;
}) {
  const { data: session } = useSession();
  const [reg, setReg] = useState(existingRegistration);
  const [attendanceMode, setAttendanceMode] = useState<"VIRTUAL" | "IN_PERSON" | "HYBRID">(
    eventType
  );
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session?.user) {
    return (
      <div className="rounded-2xl border border-[#DFD6EE] bg-[#F8F7FA] p-6">
        <h3 className="font-heading text-lg font-bold text-[#20043E]">
          Register for This Event
        </h3>
        <p className="mt-2 text-sm text-[#5B5866]">
          Sign in or create a free attendee account to receive your instant QR ticket and enter the virtual venue.
        </p>
        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/events/${eventSlug}`)}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#351064] px-6 text-sm font-semibold text-white hover:bg-[#20043E]"
          >
            Sign In to Register
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#351064]/25 bg-white px-6 text-sm font-semibold text-[#351064]"
          >
            Create Free Account
          </Link>
        </div>
      </div>
    );
  }

  if (reg && reg.status !== "CANCELLED") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
        <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          You&apos;re Registered ({reg.status})
        </div>
        <p className="mt-2 text-xs text-emerald-900">
          Registration ID: <strong className="font-mono">{reg.registrationCode}</strong>
        </p>

        {reg.qrDataUrl && (
          <div className="mt-4 inline-block rounded-xl bg-white p-3 border border-emerald-200 shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={reg.qrDataUrl}
              alt={`QR ticket for ${reg.registrationCode}`}
              width={140}
              height={140}
            />
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={`/events/${eventSlug}/venue`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#351064] px-6 text-sm font-semibold text-white hover:bg-[#20043E]"
          >
            Enter Virtual Venue
          </Link>
          <Link
            href="/my-events"
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#351064]/25 bg-white px-5 text-xs font-semibold text-[#351064]"
          >
            <Ticket className="h-3.5 w-3.5" aria-hidden="true" /> Manage Ticket in My Events
          </Link>
        </div>
      </div>
    );
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          attendanceMode,
          customResponses: responses,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Registration failed.");
        return;
      }
      setReg({
        id: json.registration.id,
        registrationCode: json.registration.registrationCode,
        status: json.registration.status,
        ticketNumber: json.ticket?.ticketNumber,
        qrDataUrl: json.ticket?.qrDataUrl,
      });
    } catch {
      setError("Network error completing registration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleRegister} className="rounded-2xl border border-[#DFD6EE] bg-white p-6 shadow-xs space-y-4">
      <h3 className="font-heading text-lg font-bold text-[#20043E]">
        Complete Event Registration
      </h3>
      <p className="text-xs text-[#5B5866]">
        Registering as <strong>{session.user.name}</strong> ({session.user.email})
      </p>

      <div>
        <label htmlFor="att-mode" className="block text-xs font-semibold text-[#20043E] mb-1">
          Attendance Mode
        </label>
        <select
          id="att-mode"
          value={attendanceMode}
          onChange={(e) => setAttendanceMode(e.target.value as "VIRTUAL" | "IN_PERSON" | "HYBRID")}
          className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3.5 py-2 text-sm"
        >
          {eventType === "HYBRID" ? (
            <>
              <option value="HYBRID">Hybrid (In-Person + Virtual)</option>
              <option value="IN_PERSON">In-Person Only</option>
              <option value="VIRTUAL">Virtual Only</option>
            </>
          ) : (
            <option value={eventType}>{eventType}</option>
          )}
        </select>
      </div>

      {customFields.map((field) => (
        <div key={field.key}>
          <label htmlFor={`cf-${field.key}`} className="block text-xs font-semibold text-[#20043E] mb-1">
            {field.label} {field.required ? "*" : ""}
          </label>
          {field.type === "select" && field.options?.length ? (
            <select
              id={`cf-${field.key}`}
              required={field.required}
              value={responses[field.key] || ""}
              onChange={(e) =>
                setResponses((prev) => ({ ...prev, [field.key]: e.target.value }))
              }
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] bg-white px-3.5 py-2 text-sm"
            >
              <option value="">Select an option</option>
              {field.options.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          ) : (
            <input
              id={`cf-${field.key}`}
              type="text"
              required={field.required}
              value={responses[field.key] || ""}
              onChange={(e) =>
                setResponses((prev) => ({ ...prev, [field.key]: e.target.value }))
              }
              className="tillu-input w-full rounded-xl border border-[#D9D0E8] px-3.5 py-2 text-sm"
            />
          )}
        </div>
      ))}

      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full min-h-[46px] rounded-full bg-[#FFC400] px-6 py-3 text-sm font-bold text-[#20043E] hover:bg-[#eab308] cursor-pointer"
      >
        {loading ? "Generating QR Ticket..." : "Confirm Registration"}
      </button>
    </form>
  );
}
