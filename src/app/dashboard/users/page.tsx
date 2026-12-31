"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  KeyRound,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Pencil,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface UserRow {
  id: string;
  name: string;
  email: string;
  company: string | null;
  jobTitle: string | null;
  isActive: boolean;
  role: { id: string; name: string; label: string };
}

interface RoleRow {
  id: string;
  name: string;
  label: string;
}

export default function DashboardUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Create form
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newRoleName, setNewRoleName] = useState("ADMIN");

  async function load() {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (roleFilter !== "ALL") params.set("role", roleFilter);
    const res = await fetch(`/api/users?${params.toString()}`);
    if (!res.ok) return;
    const json = await res.json();
    setUsers(json.users || []);
    setRoles(json.roles || []);
  }

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (roleFilter !== "ALL") params.set("role", roleFilter);
    fetch(`/api/users?${params.toString()}`)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setUsers(json.users || []);
        setRoles(json.roles || []);
      });
    return () => {
      active = false;
    };
  }, [q, roleFilter]);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        email: newEmail,
        password: newPassword,
        company: newCompany,
        jobTitle: newJobTitle,
        roleName: newRoleName,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Unable to create user account." });
      return;
    }
    setNotice({ type: "success", text: `Account created for ${json.user.email} (${json.user.role.label}).` });
    setShowCreate(false);
    setNewName("");
    setNewEmail("");
    setNewPassword("");
    setNewCompany("");
    setNewJobTitle("");
    load();
  }

  async function updateUser(
    userId: string,
    payload: {
      name?: string;
      company?: string;
      jobTitle?: string;
      roleName?: string;
      isActive?: boolean;
      revokeSessions?: boolean;
      triggerPasswordReset?: boolean;
    }
  ) {
    setNotice(null);
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...payload }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Update failed" });
      return;
    }
    if (json.revokedSessions !== undefined) {
      setNotice({
        type: "success",
        text: `Revoked ${json.revokedSessions} stored session(s) cleanly.`,
      });
      return;
    }
    if (json.passwordResetIssued) {
      setNotice({
        type: "success",
        text: json.emailSent
          ? "Secure password reset email dispatched to the user."
          : "Password reset token stored in PostgreSQL (configure RESEND_API_KEY or SMTP_* to deliver email).",
      });
      return;
    }
    setNotice({ type: "success", text: `Updated permissions for ${json.user.email}.` });
    setEditingUser(null);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#20043E]">
            Admin User &amp; Role-Based Access Control
          </h1>
          <p className="text-sm text-[#5B5866]">
            Create authorized accounts, assign server-enforced roles, toggle account status, revoke sessions, and issue password resets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Create Account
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
            placeholder="Search by user name, email, or company..."
            className="w-full rounded-xl border border-[#DFD6EE] pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
        <select
          aria-label="Filter by role"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-[#DFD6EE] bg-white px-3 py-2 text-xs font-semibold text-[#351064]"
        >
          <option value="ALL">All Roles</option>
          {roles.map((r) => (
            <option key={r.id} value={r.name}>
              {r.label}
            </option>
          ))}
        </select>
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
          {notice.type === "error" ? (
            <AlertCircle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span className="break-all">{notice.text}</span>
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreateUser}
          className="rounded-2xl border border-[#DFD6EE] bg-white p-6 space-y-4 shadow-sm"
        >
          <h2 className="font-heading text-lg font-bold text-[#20043E]">
            Create Authorized Account
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="cu-name" className="block text-xs font-semibold mb-1">Full Name *</label>
              <input
                id="cu-name"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cu-email" className="block text-xs font-semibold mb-1">Work Email *</label>
              <input
                id="cu-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cu-pass" className="block text-xs font-semibold mb-1">Strong Password *</label>
              <input
                id="cu-pass"
                type="password"
                required
                minLength={8}
                placeholder="Min 8 chars, upper, lower, number"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cu-comp" className="block text-xs font-semibold mb-1">Company</label>
              <input
                id="cu-comp"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cu-job" className="block text-xs font-semibold mb-1">Job Title</label>
              <input
                id="cu-job"
                value={newJobTitle}
                onChange={(e) => setNewJobTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cu-role" className="block text-xs font-semibold mb-1">Assigned Role *</label>
              <select
                id="cu-role"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] bg-white px-3 py-2 text-sm font-semibold"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-full border border-[#DFD6EE] px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Create User
            </button>
          </div>
        </form>
      )}

      {editingUser && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUser(editingUser.id, {
              name: editingUser.name,
              company: editingUser.company || "",
              jobTitle: editingUser.jobTitle || "",
            });
          }}
          className="rounded-2xl border border-[#DFD6EE] bg-white p-5 space-y-4 shadow-sm"
        >
          <h2 className="font-heading text-base font-bold text-[#20043E]">
            Edit Details for {editingUser.email}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              value={editingUser.name}
              onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
              placeholder="Full Name"
              className="rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
            />
            <input
              value={editingUser.company || ""}
              onChange={(e) => setEditingUser({ ...editingUser, company: e.target.value })}
              placeholder="Company"
              className="rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
            />
            <input
              value={editingUser.jobTitle || ""}
              onChange={(e) => setEditingUser({ ...editingUser, jobTitle: e.target.value })}
              placeholder="Job Title"
              className="rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-[#351064] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
            >
              Save Details
            </button>
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="rounded-full border border-[#DFD6EE] px-4 py-1.5 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white shadow-xs">
        <table className="w-full min-w-[880px] text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-xs uppercase text-[#5B5866]">
              <th scope="col" className="px-5 py-3.5">User</th>
              <th scope="col" className="px-4 py-3.5">Company / Title</th>
              <th scope="col" className="px-4 py-3.5">Role</th>
              <th scope="col" className="px-4 py-3.5">Account Status</th>
              <th scope="col" className="px-4 py-3.5 text-right">Security &amp; Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEBF5]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#20043E]">{u.name}</p>
                  <p className="text-xs text-[#5B5866]">{u.email}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                  {u.company || "—"}
                  {u.jobTitle ? ` · ${u.jobTitle}` : ""}
                </td>
                <td className="px-4 py-3.5">
                  <select
                    aria-label={`Role for ${u.email}`}
                    value={u.role.name}
                    onChange={(e) => updateUser(u.id, { roleName: e.target.value })}
                    className="rounded-lg border border-[#DFD6EE] bg-white px-2.5 py-1 text-xs font-semibold text-[#351064]"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                    className="cursor-pointer"
                    title="Click to toggle Active / Inactive"
                  >
                    <Badge variant={u.isActive ? "green" : "red"}>
                      {u.isActive ? "Active" : "Deactivated"}
                    </Badge>
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex flex-wrap justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingUser(u)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-2.5 py-1 text-[11px] font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => updateUser(u.id, { triggerPasswordReset: true })}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-2.5 py-1 text-[11px] font-semibold text-[#351064] hover:bg-[#F5ECFF] cursor-pointer"
                    >
                      <KeyRound className="h-3 w-3" /> Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => updateUser(u.id, { revokeSessions: true })}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-50 cursor-pointer"
                    >
                      <LogOut className="h-3 w-3" /> Revoke
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
