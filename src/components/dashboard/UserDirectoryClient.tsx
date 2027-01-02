"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  KeyRound,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Trash2,
  Download,
  ShieldCheck,
  UserCheck,
  UserX,
  ArrowUpDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

interface UserRow {
  id: string;
  name: string;
  email: string;
  company: string | null;
  jobTitle: string | null;
  isActive: boolean;
  createdAt: string;
  role: { id: string; name: string; label: string };
  _count?: { organizedEvents: number; registrations: number; sessions: number };
}

interface RoleRow {
  id: string;
  name: string;
  label: string;
}

interface Props {
  title: string;
  description: string;
  roleGroup?: "admins" | "organizers";
  defaultCreateRole?: string;
  isSuperAdmin: boolean;
}

export function UserDirectoryClient({
  title,
  description,
  roleGroup,
  defaultCreateRole = "ATTENDEE",
  isSuperAdmin,
}: Props) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"createdAt" | "name" | "email" | "isActive">("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newRoleName, setNewRoleName] = useState(defaultCreateRole);

  const buildParams = useCallback(
    (includeFormat?: "csv") => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "15",
        sortBy,
        sortDir,
      });
      if (roleGroup) params.set("roleGroup", roleGroup);
      if (q.trim()) params.set("q", q.trim());
      if (!roleGroup && roleFilter !== "ALL") params.set("role", roleFilter);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (includeFormat) params.set("format", includeFormat);
      return params;
    },
    [page, sortBy, sortDir, roleGroup, q, roleFilter, statusFilter]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users?${buildParams().toString()}`);
      const json = await res.json();
      if (!res.ok) {
        setNotice({ type: "error", text: json.error || "Unable to load users." });
        setUsers([]);
        return;
      }
      setUsers(json.users || []);
      setRoles(json.roles || []);
      setTotal(json.total ?? 0);
      setTotalPages(json.totalPages ?? 1);
      setSelectedIds([]);
    } finally {
      setLoading(false);
    }
  }, [buildParams]);

  useEffect(() => {
    let active = true;
    fetch(`/api/users?${buildParams().toString()}`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setNotice({ type: "error", text: json.error || "Unable to load users." });
          setUsers([]);
          setLoading(false);
          return;
        }
        setUsers(json.users || []);
        setRoles(json.roles || []);
        setTotal(json.total ?? 0);
        setTotalPages(json.totalPages ?? 1);
        setSelectedIds([]);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildParams]);

  function toggleSort(col: "createdAt" | "name" | "email" | "isActive") {
    setPage(1);
    if (sortBy === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(col);
      setSortDir("asc");
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectAll() {
    if (selectedIds.length === users.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(users.map((u) => u.id));
    }
  }

  const assignableRoles = roles.filter((r) => {
    if (roleGroup === "admins") return r.name === "SUPER_ADMIN" || r.name === "ADMIN";
    if (!isSuperAdmin && (r.name === "SUPER_ADMIN" || r.name === "ADMIN")) return false;
    return true;
  });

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
      setNotice({ type: "error", text: json.error || "Unable to create account." });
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
      setNotice({ type: "error", text: json.error || "Update failed." });
      return;
    }
    if (json.revokedSessions !== undefined) {
      setNotice({ type: "success", text: `Revoked ${json.revokedSessions} active session(s).` });
      return;
    }
    if (json.passwordResetIssued) {
      setNotice({
        type: "success",
        text: json.emailSent
          ? "Password reset email dispatched."
          : "Reset token stored in PostgreSQL (configure RESEND_API_KEY or SMTP to deliver email).",
      });
      return;
    }
    setNotice({ type: "success", text: `Updated account for ${json.user.email}.` });
    setEditingUser(null);
    load();
  }

  async function deleteUser(userId: string) {
    setNotice(null);
    const res = await fetch(`/api/users?id=${encodeURIComponent(userId)}`, { method: "DELETE" });
    const json = await res.json();
    setConfirmDeleteId(null);
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Unable to remove account." });
      return;
    }
    setNotice({ type: "success", text: "Account suspended and soft-deleted cleanly." });
    load();
  }

  async function runBulkAction(bulkAction: "ACTIVATE" | "DEACTIVATE" | "DELETE") {
    setNotice(null);
    setConfirmBulkDelete(false);
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userIds: selectedIds, bulkAction }),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice({ type: "error", text: json.error || "Bulk action failed." });
      return;
    }
    setNotice({
      type: "success",
      text: `Bulk ${bulkAction.toLowerCase()} completed on ${json.affected} account(s).`,
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-sm text-[#5B5866]">
            {description} ({total} total)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/users?${buildParams("csv").toString()}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DFD6EE] bg-white px-4 py-2 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV
          </a>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#351064] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Create Account
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-3 rounded-2xl border border-[#E7E1F0] bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5B5866]" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search name, email, or organization..."
            className="w-full rounded-xl border border-[#DFD6EE] pl-9 pr-3 py-2 text-xs sm:text-sm"
          />
        </div>
        {!roleGroup && (
          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value);
            }}
            className="rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs font-semibold"
          >
            <option value="ALL">All Roles</option>
            {roles.map((r) => (
              <option key={r.id} value={r.name}>
                {r.label}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Filter by account status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-xl border border-[#DFD6EE] px-3 py-2 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E1F0] bg-white px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 adm-accent" aria-hidden="true" />
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => runBulkAction("ACTIVATE")}
              className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-3 py-1.5 font-semibold cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" /> Activate
            </button>
            <button
              type="button"
              onClick={() => runBulkAction("DEACTIVATE")}
              className="inline-flex items-center gap-1 rounded-full border border-amber-200 px-3 py-1.5 font-semibold text-amber-800 cursor-pointer"
            >
              <UserX className="h-3.5 w-3.5" /> Suspend
            </button>
            {isSuperAdmin &&
              (confirmBulkDelete ? (
                <button
                  type="button"
                  onClick={() => runBulkAction("DELETE")}
                  className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1.5 font-semibold text-white cursor-pointer"
                >
                  Confirm Delete ({selectedIds.length})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmBulkDelete(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-semibold text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              ))}
          </div>
        </div>
      )}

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
          <span className="break-words">{notice.text}</span>
        </div>
      )}

      {/* Create Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateUser}
          className="rounded-2xl border border-[#DFD6EE] bg-white p-6 space-y-4"
        >
          <h2 className="font-heading text-lg font-bold">Create Account</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="ud-name" className="block text-xs font-semibold mb-1">Full Name *</label>
              <input
                id="ud-name"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ud-email" className="block text-xs font-semibold mb-1">Work Email *</label>
              <input
                id="ud-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ud-pass" className="block text-xs font-semibold mb-1">Strong Password *</label>
              <input
                id="ud-pass"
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
              <label htmlFor="ud-comp" className="block text-xs font-semibold mb-1">Organization</label>
              <input
                id="ud-comp"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ud-job" className="block text-xs font-semibold mb-1">Job Title</label>
              <input
                id="ud-job"
                value={newJobTitle}
                onChange={(e) => setNewJobTitle(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ud-role" className="block text-xs font-semibold mb-1">Role *</label>
              <select
                id="ud-role"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="w-full rounded-xl border border-[#DFD6EE] px-3 py-2 text-sm font-semibold"
              >
                {assignableRoles.map((r) => (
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

      {/* Edit Form */}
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
          className="rounded-2xl border border-[#DFD6EE] bg-white p-5 space-y-4"
        >
          <h2 className="font-heading text-base font-bold">Edit {editingUser.email}</h2>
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
              placeholder="Organization"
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
              Save Changes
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

      {/* Enterprise Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E7E1F0] bg-white">
        {loading ? (
          <div className="p-8 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg adm-surface-alt" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#5B5866]">
            No accounts match your current search or filter criteria.
          </div>
        ) : (
          <table className="w-full min-w-[920px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#EFEBF5] bg-[#F8F7FA] text-[11px] uppercase tracking-wider">
                <th scope="col" className="w-10 px-4 py-3.5">
                  <input
                    type="checkbox"
                    aria-label="Select all users"
                    checked={users.length > 0 && selectedIds.length === users.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th scope="col" className="px-4 py-3.5">
                  <button type="button" onClick={() => toggleSort("name")} className="inline-flex items-center gap-1 cursor-pointer">
                    User <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3.5">Organization / Title</th>
                <th scope="col" className="px-4 py-3.5">Role</th>
                <th scope="col" className="px-4 py-3.5">
                  <button type="button" onClick={() => toggleSort("isActive")} className="inline-flex items-center gap-1 cursor-pointer">
                    Status <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3.5">
                  <button type="button" onClick={() => toggleSort("createdAt")} className="inline-flex items-center gap-1 cursor-pointer">
                    Created <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEBF5]">
              {users.map((u) => {
                const isPrivileged = u.role.name === "SUPER_ADMIN" || u.role.name === "ADMIN";
                const canMutate = isSuperAdmin || !isPrivileged;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3.5">
                      <input
                        type="checkbox"
                        aria-label={`Select ${u.email}`}
                        disabled={!canMutate}
                        checked={selectedIds.includes(u.id)}
                        onChange={() => toggleSelect(u.id)}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">{u.name}</p>
                      <p className="text-xs text-[#5B5866]">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                      {u.company || "—"}
                      {u.jobTitle ? ` · ${u.jobTitle}` : ""}
                      {roleGroup === "organizers" && u._count && (
                        <span className="block font-semibold adm-accent mt-0.5">
                          {u._count.organizedEvents} event(s)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {canMutate ? (
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role.name}
                          onChange={(e) => updateUser(u.id, { roleName: e.target.value })}
                          className="rounded-lg border border-[#DFD6EE] px-2.5 py-1 text-xs font-semibold"
                        >
                          {roles
                            .filter((r) => isSuperAdmin || (r.name !== "SUPER_ADMIN" && r.name !== "ADMIN"))
                            .map((r) => (
                              <option key={r.id} value={r.name}>
                                {r.label}
                              </option>
                            ))}
                        </select>
                      ) : (
                        <Badge variant="yellow">{u.role.label}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      {canMutate ? (
                        <button
                          type="button"
                          onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                          className="cursor-pointer"
                          title="Click to toggle Active / Suspended"
                        >
                          <Badge variant={u.isActive ? "green" : "red"}>
                            {u.isActive ? "Active" : "Suspended"}
                          </Badge>
                        </button>
                      ) : (
                        <Badge variant={u.isActive ? "green" : "red"}>
                          {u.isActive ? "Active" : "Suspended"}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5B5866]">
                      {formatDateTime(u.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {canMutate ? (
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingUser(u)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => updateUser(u.id, { triggerPasswordReset: true })}
                              className="inline-flex items-center gap-1 rounded-full border border-[#DFD6EE] px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
                            >
                              <KeyRound className="h-3 w-3" /> Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => updateUser(u.id, { revokeSessions: true })}
                            className="inline-flex items-center gap-1 rounded-full border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-800 cursor-pointer"
                          >
                            <LogOut className="h-3 w-3" /> Revoke
                          </button>
                          {isSuperAdmin &&
                            (confirmDeleteId === u.id ? (
                              <button
                                type="button"
                                onClick={() => deleteUser(u.id)}
                                className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Delete ${u.email}`}
                                onClick={() => setConfirmDeleteId(u.id)}
                                className="inline-flex items-center gap-1 rounded-full border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" /> Delete
                              </button>
                            ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#5B5866]">Protected</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#5B5866]">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-full border border-[#DFD6EE] px-4 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-full border border-[#DFD6EE] px-4 py-1.5 font-semibold disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
