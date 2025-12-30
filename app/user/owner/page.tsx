"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

// =====================
// Mock Data (UI Only)
// =====================
const currentUser = {
  id: "u1",
  name: "Hendra",
  email: "hendra@company.com",
  system_role: "SYSTEM_ADMIN" as const,
  activeWorkspaceSlug: "it-ops",
};

const memberships: Record<string, "OWNER" | "MEMBER" | "VIEWER"> = {
  "it-ops": "OWNER",
  finance: "MEMBER",
};

const workspaces = [
  { id: "w1", name: "IT-OPS", slug: "it-ops", status: "ACTIVE" as const, ownerName: "Raka" },
  { id: "w2", name: "FINANCE", slug: "finance", status: "ACTIVE" as const, ownerName: "Sari" },
];

type TaskStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "BLOCKED" | "DONE";
type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

type Task = {
  id: string;
  title: string;
  workspace: string; // slug
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string | null; // userId
  due_at: Date;
};

const tasks: Task[] = [
  {
    id: "t1",
    title: "Deploy aplikasi HR v2.1 ke production SIUUUU",
    workspace: "it-ops",
    status: "IN_PROGRESS",
    priority: "HIGH",
    assignee: "u1",
    due_at: new Date("2025-12-30T18:00:00"),
  },
  {
    id: "t2",
    title: "Patch keamanan server database",
    workspace: "it-ops",
    status: "TODO",
    priority: "CRITICAL",
    assignee: "u2",
    due_at: new Date("2025-12-28T12:00:00"),
  },
  {
    id: "t3",
    title: "Setup monitoring alert API gateway",
    workspace: "it-ops",
    status: "BACKLOG",
    priority: "MEDIUM",
    assignee: null,
    due_at: new Date("2026-01-05T10:00:00"),
  },
  {
    id: "t4",
    title: "Closing laporan keuangan Q4 2025",
    workspace: "finance",
    status: "DONE",
    priority: "HIGH",
    assignee: "u3",
    due_at: new Date("2025-12-29T17:00:00"),
  },
  {
    id: "t5",
    title: "Verifikasi invoice vendor Desember",
    workspace: "finance",
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    assignee: "u1",
    due_at: new Date("2025-12-31T16:00:00"),
  },
  {
    id: "t6",
    title: "Persiapan audit eksternal Januari",
    workspace: "finance",
    status: "TODO",
    priority: "HIGH",
    assignee: "u4",
    due_at: new Date("2026-01-10T09:00:00"),
  },
  {
    id: "t7",
    title: "Update dokumentasi API internal",
    workspace: "it-ops",
    status: "BLOCKED",
    priority: "LOW",
    assignee: "u1",
    due_at: new Date("2026-01-15T09:00:00"),
  },
  {
    id: "t8",
    title: "Review budget Q1 2026",
    workspace: "finance",
    status: "TODO",
    priority: "MEDIUM",
    assignee: null,
    due_at: new Date("2026-01-08T09:00:00"),
  },
];

type Notification = {
  id: string;
  message: string;
  workspace: string; // slug
  read: boolean;
  created_at: Date;
};

const notifications: Notification[] = [
  {
    id: "n1",
    message: "Andi menambah komentar di 'Deploy aplikasi HR v2.1'",
    workspace: "it-ops",
    read: false,
    created_at: new Date("2025-12-29T10:30:00"),
  },
  {
    id: "n2",
    message: "Task 'Patch keamanan server' melewati deadline",
    workspace: "it-ops",
    read: false,
    created_at: new Date("2025-12-29T09:15:00"),
  },
  {
    id: "n3",
    message: "Rina mengundang Anda ke workspace Finance",
    workspace: "finance",
    read: false,
    created_at: new Date("2025-12-28T16:00:00"),
  },
  {
    id: "n4",
    message: "Task 'Closing Q4' telah diselesaikan oleh Dewi",
    workspace: "finance",
    read: true,
    created_at: new Date("2025-12-28T14:20:00"),
  },
  {
    id: "n5",
    message: "Reminder: 'Verifikasi invoice' deadline besok",
    workspace: "finance",
    read: true,
    created_at: new Date("2025-12-27T08:00:00"),
  },
];

// Mock pending invites (ties to workspace_invites concept)
const pendingInvitesByWorkspace: Record<string, number> = {
  "it-ops": 0,
  finance: 1,
};

// =====================
// Helpers
// =====================
function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function formatDateRelative(date: Date): string {
  const today = startOfDay(new Date());
  const target = startOfDay(date);
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Hari ini";
  if (diffDays === 1) return "Besok";
  if (diffDays === -1) return "Kemarin";
  if (diffDays < 0) return `${Math.abs(diffDays)} hari lalu`;
  return target.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function isOverdue(task: Task): boolean {
  if (task.status === "DONE") return false;
  return task.due_at.getTime() < Date.now();
}

function getPriorityBadge(priority: TaskPriority) {
  switch (priority) {
    case "CRITICAL":
      return "bg-red-100 text-red-700 border-red-200";
    case "HIGH":
      return "bg-orange-100 text-orange-700 border-orange-200";
    case "MEDIUM":
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    case "LOW":
      return "bg-green-100 text-green-700 border-green-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

function getStatusPill(status: TaskStatus) {
  switch (status) {
    case "BACKLOG":
      return "bg-slate-100 text-slate-700";
    case "TODO":
      return "bg-blue-100 text-blue-700";
    case "IN_PROGRESS":
      return "bg-amber-100 text-amber-800";
    case "BLOCKED":
      return "bg-red-100 text-red-700";
    case "DONE":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getRolePill(role: "OWNER" | "MEMBER" | "VIEWER") {
  switch (role) {
    case "OWNER":
      return "bg-blue-100 text-blue-700";
    case "MEMBER":
      return "bg-emerald-100 text-emerald-700";
    case "VIEWER":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function sortTasksForPriority(a: Task, b: Task) {
  const ao = isOverdue(a);
  const bo = isOverdue(b);
  if (ao !== bo) return ao ? -1 : 1;

  const ad = a.due_at.getTime();
  const bd = b.due_at.getTime();
  if (ad !== bd) return ad - bd;

  const prioRank: Record<TaskPriority, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
  return prioRank[b.priority] - prioRank[a.priority];
}

type ScopeMode = "WORKSPACE" | "ALL";

function NavItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={[
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition",
        active ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100",
      ].join(" ")}
    >
      <span className="w-2 h-2 rounded-full bg-current opacity-60" />
      {label}
    </Link>
  );
}

function SmallIconButton({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
    >
      {children}
    </button>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
      {name.trim().charAt(0).toUpperCase()}
    </div>
  );
}

function TaskCard({
  task,
  wsName,
  mine,
}: {
  task: Task;
  wsName: string;
  mine: boolean;
}) {
  const overdue = isOverdue(task);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm hover:shadow-md transition">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2">
              {task.title}
            </h4>
            {mine && (
              <span className="text-[11px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                Saya
              </span>
            )}
            {overdue && (
              <span className="text-[11px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full border border-red-200">
                Overdue
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[11px] px-2 py-0.5 rounded-full ${getStatusPill(task.status)}`}>
              {task.status}
            </span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full border ${getPriorityBadge(task.priority)}`}>
              {task.priority}
            </span>
            <span className="text-[11px] text-gray-500">{wsName}</span>
            <span className={`text-[11px] ${overdue ? "text-red-600 font-semibold" : "text-gray-500"}`}>
              {formatDateRelative(task.due_at)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Avatar name={mine ? currentUser.name : "User"} />
            <span>{mine ? currentUser.name : "Assignee"}</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 text-right">
          <Link
            href={`/w/${task.workspace}`}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
            title="Buka workspace"
          >
            Buka →
          </Link>
        </div>
      </div>
    </div>
  );
}

// =====================
// Page
// =====================
export default function MemberPage() {
  const [selectedWorkspace, setSelectedWorkspace] = useState(currentUser.activeWorkspaceSlug);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scopeMode, setScopeMode] = useState<ScopeMode>("WORKSPACE");
  const [search, setSearch] = useState("");
  const [panelTab, setPanelTab] = useState<"actions" | "notifications">("actions");
  const [mainTab, setMainTab] = useState<"overview" | "board" | "panel">("overview");

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!dropdownRef.current) return;
      if (dropdownRef.current.contains(e.target as Node)) return;
      setDropdownOpen(false);
    }
    if (dropdownOpen) document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [dropdownOpen]);

  const currentWorkspace = useMemo(
    () => workspaces.find((w) => w.slug === selectedWorkspace),
    [selectedWorkspace]
  );

  const currentRole = memberships[selectedWorkspace];

  const canCreateTask = currentRole === "OWNER" || currentRole === "MEMBER";
  const canCreateProject = currentRole === "OWNER";
  const canManageMembers = currentRole === "OWNER";

  const pendingInvites = pendingInvitesByWorkspace[selectedWorkspace] ?? 0;

  const scopedTasks = useMemo(() => {
    const base = scopeMode === "ALL" ? tasks : tasks.filter((t) => t.workspace === selectedWorkspace);
    const bySearch = search.trim()
      ? base.filter((t) => t.title.toLowerCase().includes(search.trim().toLowerCase()))
      : base;
    return [...bySearch].sort(sortTasksForPriority);
  }, [scopeMode, selectedWorkspace, search]);

  const scopedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => b.created_at.getTime() - a.created_at.getTime());
  }, []);

  const kpi = useMemo(() => {
    const activeTasks = scopedTasks.filter((t) => t.status !== "DONE").length;
    const overdueTasks = scopedTasks.filter((t) => isOverdue(t)).length;
    const blockedTasks = scopedTasks.filter((t) => t.status === "BLOCKED").length;
    const myTasks = scopedTasks.filter((t) => t.assignee === currentUser.id && t.status !== "DONE").length;
    const unreadNotifs = scopedNotifications.filter((n) => !n.read).length;

    return { activeTasks, overdueTasks, blockedTasks, myTasks, unreadNotifs };
  }, [scopedTasks, scopedNotifications]);

  const kanban = useMemo(() => {
    const base = scopedTasks;
    return {
      TODO: base.filter((t) => t.status === "TODO" || t.status === "BACKLOG"),
      IN_PROGRESS: base.filter((t) => t.status === "IN_PROGRESS" || t.status === "BLOCKED"),
      DONE: base.filter((t) => t.status === "DONE"),
    } as const;
  }, [scopedTasks]);

  const scopeLabel = scopeMode === "ALL" ? "Semua Workspace" : currentWorkspace?.name ?? "-";

  const recentNotifications = useMemo(() => scopedNotifications.slice(0, 6), [scopedNotifications]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="flex min-h-screen">
        {/* ===================== Sidebar ===================== */}
        <aside className="hidden md:flex md:w-64 md:flex-col bg-white border-r border-gray-200">
          <div className="h-16 px-5 flex items-center gap-2 border-b border-gray-200">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">T</span>
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold text-gray-900">TaskForge</div>
              <div className="text-xs text-gray-500">Internal Company</div>
            </div>
          </div>

          <nav className="p-4 space-y-2">
            <NavItem href="/" label="Dashboard" active />
            <NavItem href="/w" label="Workspaces" />
            <NavItem href="/notifications" label="Notifikasi" />
            {currentUser.system_role === "SYSTEM_ADMIN" && <NavItem href="/admin" label="Admin Sistem" />}
          </nav>

          <div className="mt-auto p-4 border-t border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900 truncate">{currentUser.name}</div>
                <div className="text-xs text-gray-500 truncate">{currentUser.email}</div>
                <div className="mt-1 inline-flex items-center gap-2">
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${getRolePill(currentRole)}`}>
                    {currentRole}
                  </span>
                  {currentUser.system_role === "SYSTEM_ADMIN" && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      SYSTEM_ADMIN
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4">
              <button
                type="button"
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50"
                title="Logout (placeholder)"
              >
                Log out
              </button>
            </div>
          </div>
        </aside>

        {/* ===================== Main ===================== */}
        <main className="flex-1 min-w-0">
          {/* Topbar */}
          <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between gap-3">
            {/* Left: search */}
            <div className="flex items-center gap-3 flex-1">
              <div className="relative w-full max-w-xl">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full h-10 pl-10 pr-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">⌕</span>
              </div>

              {/* Workspace switcher (kept UX) */}
              <div className="relative hidden lg:block" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="h-10 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-medium text-gray-800 inline-flex items-center gap-2"
                >
                  <span className="truncate max-w-[140px]">{currentWorkspace?.name}</span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${getRolePill(currentRole)}`}>
                    {currentRole}
                  </span>
                  <span className="text-gray-500">▾</span>
                </button>

                {dropdownOpen && (
                  <div className="absolute top-full mt-2 w-72 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-gray-200">
                      <div className="text-xs text-gray-500">Pilih workspace</div>
                      <div className="text-sm font-semibold text-gray-900">Konteks kerja Anda</div>
                    </div>
                    {workspaces.map((ws) => {
                      const role = memberships[ws.slug];
                      return (
                        <button
                          key={ws.id}
                          onClick={() => {
                            setSelectedWorkspace(ws.slug);
                            setDropdownOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${ws.slug === selectedWorkspace ? "bg-blue-50" : ""
                            }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-gray-900">{ws.name}</div>
                              <div className="mt-1 flex items-center gap-2">
                                <span className={`text-[11px] px-2 py-0.5 rounded-full ${getRolePill(role)}`}>
                                  {role}
                                </span>
                                <span className="text-xs text-gray-500">Owner: {ws.ownerName}</span>
                              </div>
                            </div>
                            {ws.slug === selectedWorkspace && <span className="text-blue-600 font-bold">✓</span>}
                          </div>
                        </button>
                      );
                    })}
                    <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
                      <Link href="/w" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                        Kelola Workspaces →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: icons + new task */}
            <div className="flex items-center gap-2">
              <SmallIconButton title="Refresh (placeholder)">↻</SmallIconButton>
              <SmallIconButton title="Filter (placeholder)">⎇</SmallIconButton>
              <Link href="/notifications" className="relative">
                <SmallIconButton title="Notifikasi">
                  <span>🔔</span>
                </SmallIconButton>
                {kpi.unreadNotifs > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {kpi.unreadNotifs}
                  </span>
                )}
              </Link>

              <button
                type="button"
                className="ml-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2"
                title="New task (placeholder link)"
                onClick={() => {
                  alert("UI demo: arahkan ke /w/[slug]/tasks/new");
                }}
              >
                New task <span className="text-white/90">＋</span>
              </button>

              <div className="ml-2 hidden sm:flex items-center gap-2 pl-3 border-l border-gray-200">
                <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                  {currentUser.name.charAt(0)}
                </div>
              </div>
            </div>
          </header>

          {/* Content */}
          <div className="p-4 sm:p-6">
            {/* Title row + scope toggle */}
            <div className="flex items-start justify-between gap-3 flex-col lg:flex-row">
              <div>
                <div className="text-xs text-gray-500">Scope</div>
                <h1 className="text-2xl font-extrabold text-gray-900">Tasks</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Konteks: <span className="font-semibold text-gray-900">{scopeLabel}</span>
                </p>
              </div>

              <div className="flex flex-col gap-2 items-end w-full lg:w-auto">
                <div className="inline-flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
                  <button
                    onClick={() => setScopeMode("WORKSPACE")}
                    className={`px-3 py-2 text-sm rounded-lg transition ${scopeMode === "WORKSPACE" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    Workspace Ini
                  </button>
                  <button
                    onClick={() => setScopeMode("ALL")}
                    className={`px-3 py-2 text-sm rounded-lg transition ${scopeMode === "ALL" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    Semua
                  </button>
                </div>

                <div className="inline-flex items-center gap-1 bg-white border border-gray-200 rounded-xl p-1">
                  <button
                    onClick={() => setMainTab("overview")}
                    className={`px-3 py-2 text-sm rounded-lg transition ${mainTab === "overview" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    Ikhtisar
                  </button>
                  <button
                    onClick={() => setMainTab("board")}
                    className={`px-3 py-2 text-sm rounded-lg transition ${mainTab === "board" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    Board
                  </button>
                  <button
                    onClick={() => setMainTab("panel")}
                    className={`px-3 py-2 text-sm rounded-lg transition ${mainTab === "panel" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    Panel
                  </button>
                </div>
              </div>
            </div>

            {/* Attention banner (kept UX) */}
            {(kpi.overdueTasks > 0 || kpi.blockedTasks > 0 || pendingInvites > 0) && (
              <div className="mt-5 bg-white border border-gray-200 rounded-2xl p-4">
                <div className="flex items-start justify-between gap-3 flex-col md:flex-row">
                  <div>
                    <div className="text-sm font-semibold text-gray-900">Perlu perhatian</div>
                    <div className="text-sm text-gray-600 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                      {kpi.overdueTasks > 0 && (
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-red-500" />
                          <span>
                            <b className="text-gray-900">{kpi.overdueTasks}</b> overdue
                          </span>
                        </span>
                      )}
                      {kpi.blockedTasks > 0 && (
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-orange-500" />
                          <span>
                            <b className="text-gray-900">{kpi.blockedTasks}</b> blocked
                          </span>
                        </span>
                      )}
                      {pendingInvites > 0 && (
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>
                            <b className="text-gray-900">{pendingInvites}</b> undangan menunggu
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={scopeMode === "ALL" ? "/w" : `/w/${selectedWorkspace}`}
                      className="px-3 py-2 text-sm rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      Buka Board
                    </Link>
                    {canManageMembers && (
                      <Link
                        href={`/w/${selectedWorkspace}/members`}
                        className="px-3 py-2 text-sm rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                      >
                        Kelola Member
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ===================== Main Tabs ===================== */}
            {mainTab === "overview" && (
              <div className="space-y-6 mt-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                    <div className="text-2xl font-extrabold text-blue-600">{kpi.activeTasks}</div>
                    <div className="text-sm text-gray-600 mt-1">Tugas Aktif</div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                    <div className="text-2xl font-extrabold text-red-600">{kpi.overdueTasks}</div>
                    <div className="text-sm text-gray-600 mt-1">Overdue</div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                    <div className="text-2xl font-extrabold text-purple-600">{kpi.myTasks}</div>
                    <div className="text-sm text-gray-600 mt-1">Tugas Saya</div>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                    <div className="text-2xl font-extrabold text-orange-600">{kpi.unreadNotifs}</div>
                    <div className="text-sm text-gray-600 mt-1">Notifikasi Baru</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                  <div className="xl:col-span-2 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-gray-900">Pekerjaan Teratas</h3>
                      <span className="text-xs text-gray-500">3 item teratas</span>
                    </div>
                    <div className="space-y-3">
                      {scopedTasks.slice(0, 3).map((t) => {
                        const wsName = workspaces.find((w) => w.slug === t.workspace)?.name ?? t.workspace;
                        const mine = t.assignee === currentUser.id;
                        return <TaskCard key={t.id} task={t} wsName={wsName} mine={mine} />;
                      })}
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-gray-900">Notifikasi Terbaru</h3>
                      <Link href="/notifications" className="text-xs text-blue-600 hover:text-blue-700">
                        Lihat semua
                      </Link>
                    </div>
                    <div className="space-y-2">
                      {recentNotifications.slice(0, 3).map((n) => {
                        const wsName = workspaces.find((w) => w.slug === n.workspace)?.name ?? n.workspace;
                        return (
                          <div
                            key={n.id}
                            className={`p-3 rounded-xl border ${n.read ? "border-gray-200 bg-white" : "border-blue-200 bg-blue-50"
                              }`}
                          >
                            <div className={`text-sm ${n.read ? "text-gray-700" : "text-gray-900 font-semibold"}`}>
                              {n.message}
                            </div>
                            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                              <span>{wsName}</span>
                              <span>•</span>
                              <span>{formatDateRelative(n.created_at)}</span>
                            </div>
                          </div>
                        );
                      })}
                      {recentNotifications.length === 0 && (
                        <div className="text-xs text-gray-500">Tidak ada notifikasi</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mainTab === "board" && (
              <div className="mt-6 grid grid-cols-1 xl:grid-cols-4 gap-6">
                <section className="xl:col-span-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusPill("TODO")}`}>
                            To do
                          </span>
                          <span className="text-xs font-bold text-gray-700">{kanban.TODO.length}</span>
                        </div>
                        <button
                          type="button"
                          className="text-xs font-semibold text-blue-700 hover:text-blue-800"
                          title="Add (placeholder)"
                        >
                          + Add
                        </button>
                      </div>

                      <div className="mt-4 space-y-3">
                        {kanban.TODO.slice(0, 4).map((t) => {
                          const wsName = workspaces.find((w) => w.slug === t.workspace)?.name ?? t.workspace;
                          const mine = t.assignee === currentUser.id;
                          return <TaskCard key={t.id} task={t} wsName={wsName} mine={mine} />;
                        })}
                        {kanban.TODO.length > 4 && (
                          <div className="text-xs text-gray-600 text-center">
                            +{kanban.TODO.length - 4} lagi
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusPill("IN_PROGRESS")}`}>
                            In progress
                          </span>
                          <span className="text-xs font-bold text-gray-700">{kanban.IN_PROGRESS.length}</span>
                        </div>
                        <button
                          type="button"
                          className="text-xs font-semibold text-amber-800 hover:text-amber-900"
                          title="Add (placeholder)"
                        >
                          + Add
                        </button>
                      </div>

                      <div className="mt-4 space-y-3">
                        {kanban.IN_PROGRESS.slice(0, 4).map((t) => {
                          const wsName = workspaces.find((w) => w.slug === t.workspace)?.name ?? t.workspace;
                          const mine = t.assignee === currentUser.id;
                          return <TaskCard key={t.id} task={t} wsName={wsName} mine={mine} />;
                        })}
                        {kanban.IN_PROGRESS.length > 4 && (
                          <div className="text-xs text-gray-600 text-center">
                            +{kanban.IN_PROGRESS.length - 4} lagi
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusPill("DONE")}`}>
                            Done
                          </span>
                          <span className="text-xs font-bold text-gray-700">{kanban.DONE.length}</span>
                        </div>
                        <button
                          type="button"
                          className="text-xs font-semibold text-rose-700 hover:text-rose-800"
                          title="Add (placeholder)"
                        >
                          + Add
                        </button>
                      </div>

                      <div className="mt-4 space-y-3">
                        {kanban.DONE.slice(0, 4).map((t) => {
                          const wsName = workspaces.find((w) => w.slug === t.workspace)?.name ?? t.workspace;
                          const mine = t.assignee === currentUser.id;
                          return <TaskCard key={t.id} task={t} wsName={wsName} mine={mine} />;
                        })}
                        {kanban.DONE.length > 4 && (
                          <div className="text-xs text-gray-600 text-center">
                            +{kanban.DONE.length - 4} lagi
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 text-xs text-gray-500">
                    Catatan: Kolom “To do” mencakup BACKLOG+TODO, “In progress” mencakup IN_PROGRESS+BLOCKED (UX tetap).
                  </div>
                </section>

                <aside className="space-y-4">
                  <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                      <div className="text-sm font-semibold text-gray-900">Panel</div>
                      <div className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1">
                        <button
                          onClick={() => setPanelTab("actions")}
                          className={`px-2 py-1 text-xs rounded-lg ${panelTab === "actions" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-white"
                            }`}
                        >
                          Actions
                        </button>
                        <button
                          onClick={() => setPanelTab("notifications")}
                          className={`px-2 py-1 text-xs rounded-lg ${panelTab === "notifications" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-white"
                            }`}
                        >
                          Notif
                        </button>
                      </div>
                    </div>

                    {panelTab === "actions" ? (
                      <div className="p-3 space-y-2">
                        <Link
                          href={`/w/${selectedWorkspace}`}
                          className="block w-full px-3 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold text-center hover:bg-blue-700"
                        >
                          Buka Workspace
                        </Link>

                        {canCreateTask ? (
                          <Link
                            href={`/w/${selectedWorkspace}/tasks/new`}
                            className="block w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                          >
                            Buat Task Baru
                          </Link>
                        ) : (
                          <div className="px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 text-sm text-center">
                            VIEWER: tidak bisa membuat task
                          </div>
                        )}

                        {canCreateProject && (
                          <Link
                            href={`/w/${selectedWorkspace}/projects/new`}
                            className="block w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                          >
                            Buat Project
                          </Link>
                        )}

                        {canManageMembers && (
                          <Link
                            href={`/w/${selectedWorkspace}/members`}
                            className="block w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                          >
                            Kelola Member & Undangan
                          </Link>
                        )}

                        <Link
                          href="/notifications"
                          className="block w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                        >
                          Notifikasi
                        </Link>

                        {currentUser.system_role === "SYSTEM_ADMIN" && (
                          <Link
                            href="/admin"
                            className="block w-full px-3 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold text-center hover:bg-red-700"
                          >
                            Admin Sistem
                          </Link>
                        )}

                        <div className="mt-3 rounded-xl bg-gray-50 border border-gray-200 p-3">
                          <div className="text-xs text-gray-500">Workspace</div>
                          <div className="text-sm font-semibold text-gray-900">{currentWorkspace?.name}</div>
                          <div className="mt-2 flex items-center justify-between text-xs text-gray-600">
                            <span>Owner</span>
                            <span className="font-medium text-gray-900">{currentWorkspace?.ownerName}</span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-xs text-gray-600">
                            <span>Undangan</span>
                            <span className="font-medium text-gray-900">{pendingInvites}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 space-y-2">
                        {recentNotifications.map((n) => {
                          const wsName = workspaces.find((w) => w.slug === n.workspace)?.name ?? n.workspace;
                          return (
                            <div
                              key={n.id}
                              className={`p-3 rounded-xl border ${n.read ? "border-gray-200 bg-white" : "border-blue-200 bg-blue-50"
                                }`}
                            >
                              <div className={`text-sm ${n.read ? "text-gray-700" : "text-gray-900 font-semibold"}`}>
                                {n.message}
                              </div>
                              <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                                <span>{wsName}</span>
                                <span>•</span>
                                <span>{formatDateRelative(n.created_at)}</span>
                              </div>
                            </div>
                          );
                        })}
                        <Link href="/notifications" className="block text-sm font-semibold text-blue-600 hover:text-blue-700">
                          Lihat semua →
                        </Link>
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            )}

            {mainTab === "panel" && (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                  <div className="text-sm font-semibold text-gray-900 mb-3">Tindakan Cepat</div>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Link
                      href={`/w/${selectedWorkspace}`}
                      className="px-4 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold text-center hover:bg-blue-700"
                    >
                      Buka Workspace
                    </Link>
                    {canCreateTask ? (
                      <Link
                        href={`/w/${selectedWorkspace}/tasks/new`}
                        className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                      >
                        Buat Task Baru
                      </Link>
                    ) : (
                      <div className="px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 text-sm text-center">
                        VIEWER: tidak bisa membuat task
                      </div>
                    )}
                    {canCreateProject && (
                      <Link
                        href={`/w/${selectedWorkspace}/projects/new`}
                        className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                      >
                        Buat Project
                      </Link>
                    )}
                    {canManageMembers && (
                      <Link
                        href={`/w/${selectedWorkspace}/members`}
                        className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                      >
                        Kelola Member & Undangan
                      </Link>
                    )}
                    <Link
                      href="/notifications"
                      className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-800 text-sm font-semibold text-center hover:bg-gray-50"
                    >
                      Notifikasi
                    </Link>
                    {currentUser.system_role === "SYSTEM_ADMIN" && (
                      <Link
                        href="/admin"
                        className="px-4 py-3 rounded-xl bg-red-600 text-white text-sm font-semibold text-center hover:bg-red-700"
                      >
                        Admin Sistem
                      </Link>
                    )}
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                  <div className="text-sm font-semibold text-gray-900 mb-3">Ringkasan Workspace</div>
                  <div className="space-y-2 text-sm text-gray-700">
                    <div className="flex items-center justify-between">
                      <span>Nama</span>
                      <span className="font-semibold text-gray-900">{currentWorkspace?.name}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Owner</span>
                      <span className="font-semibold text-gray-900">{currentWorkspace?.ownerName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Undangan pending</span>
                      <span className="font-semibold text-gray-900">{pendingInvites}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Peran Anda</span>
                      <span className={`text-[11px] px-2 py-0.5 rounded-full ${getRolePill(currentRole)}`}>
                        {currentRole}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}