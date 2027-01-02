"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Save, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface RoleRow {
  id: string;
  name: string;
  label: string;
  description: string | null;
  permissions: string[];
  _count: { users: number };
}

export default function DashboardRolesPage() {
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [draftPerms, setDraftPerms] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/roles");
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAccessDenied(json.error || "Only Super Admins can manage roles and permissions.");
      setLoading(false);
      return;
    }
    setAccessDenied(null);
    const list: RoleRow[] = json.roles || [];
    setRoles(list);
    const map: Record<string, string> = {};
    for (const r of list) {
      map[r.id] = Array.isArray(r.permissions) ? r.permissions.join(", ") : "";
    }
    setDraftPerms(map);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/roles")
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setAccessDenied(json.error || "Only Super Admins can manage roles and permissions.");
          setLoading(false);
          return;
        }
        setAccessDenied(null);
        const list: RoleRow[] = json.roles || [];
        setRoles(list);
        const map: Record<string, string> = {};
        for (const r of list) {
          map[r.id] = Array.isArray(r.permissions) ? r.permissions.join(", ") : "";
        }
        setDraftPerms(map);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveRole(role: RoleRow) {
    setNotice(null);
    const permissions = (draftPerms[role.id] || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/roles", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: role.id, permissions }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Unable to update role permissions." });
      return;
    }
    setNotice({ type: "success", text: `Permissions saved for ${role.label}.` });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Roles &amp; Permissions Matrix</h1>
        <p className="mt-1 text-sm text-[#5B5866]">
          Inspect and configure server-side permissions across all five system roles. Critical roles are protected against accidental removal.
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "error"
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-emerald-300 bg-emerald-50 text-emerald-700"
          }`}
        >
          {notice.type === "error" ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
          {notice.text}
        </div>
      )}

      {accessDenied ? (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center text-sm font-medium text-amber-800">
          {accessDenied}
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl border border-[#E7E1F0] bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {roles.map((r) => (
            <div key={r.id} className="rounded-2xl border border-[#E7E1F0] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5ECFF]">
                    <ShieldCheck className="h-5 w-5 adm-accent" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading text-base font-bold">{r.label}</h2>
                      <Badge variant={r.name === "SUPER_ADMIN" ? "yellow" : "purple"}>{r.name}</Badge>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#5B5866]">
                        <Lock className="h-3 w-3" /> System Role
                      </span>
                    </div>
                    <p className="text-xs text-[#5B5866]">{r.description || "Core platform access role."}</p>
                  </div>
                </div>
                <Badge variant="gray">{r._count.users} account(s)</Badge>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  aria-label={`Permissions for ${r.name}`}
                  value={draftPerms[r.id] ?? ""}
                  onChange={(e) => setDraftPerms((prev) => ({ ...prev, [r.id]: e.target.value }))}
                  placeholder="Comma-separated permission scopes (e.g. events:manage, reports:event)"
                  className="flex-1 rounded-xl border border-[#DFD6EE] px-3 py-2 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => saveRole(r)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" /> Save Permissions
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
