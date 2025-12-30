"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { NavSide } from "../../../components/NavSide";
import { NavTop } from "../../../components/NavTop";
import { IkhtisarSection } from "../../../components/member/ikhtisar";
import { BoardSection } from "../../../components/member/board";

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
        title: "Deploy aplikasi HR v2.1 ke production YAAAA",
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
    const [notificationOpen, setNotificationOpen] = useState(false);
    const [scopeMode, setScopeMode] = useState<ScopeMode>("WORKSPACE");
    const [search, setSearch] = useState("");
    const [mainTab, setMainTab] = useState<"overview" | "board">("overview");

    const dropdownRef = useRef<HTMLDivElement | null>(null);
    const notificationRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        function onDown(e: MouseEvent) {
            if (!dropdownRef.current) return;
            if (dropdownRef.current.contains(e.target as Node)) return;
            setDropdownOpen(false);
        }
        if (dropdownOpen) document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, [dropdownOpen]);

    useEffect(() => {
        function onDown(e: MouseEvent) {
            if (!notificationRef.current) return;
            if (notificationRef.current.contains(e.target as Node)) return;
            setNotificationOpen(false);
        }
        if (notificationOpen) document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, [notificationOpen]);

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

    const renderTaskCard = (t: Task, wsName: string, mine: boolean) => (
        <TaskCard key={t.id} task={t} wsName={wsName} mine={mine} />
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
            <div className="flex min-h-screen">
                {/* ===================== Sidebar ===================== */}
                <NavSide currentUser={currentUser} currentRole={currentRole} getRolePill={getRolePill} />

                {/* ===================== Main ===================== */}
                <main className="flex-1 min-w-0">
                    <NavTop
                        search={search}
                        onSearchChange={setSearch}
                        currentWorkspace={currentWorkspace}
                        currentRole={currentRole}
                        memberships={memberships}
                        getRolePill={getRolePill}
                        dropdownOpen={dropdownOpen}
                        setDropdownOpen={setDropdownOpen}
                        dropdownRef={dropdownRef}
                        workspaces={workspaces}
                        selectedWorkspace={selectedWorkspace}
                        setSelectedWorkspace={setSelectedWorkspace}
                        notificationOpen={notificationOpen}
                        setNotificationOpen={setNotificationOpen}
                        notificationRef={notificationRef}
                        kpi={kpi}
                        recentNotifications={recentNotifications}
                        formatDateRelative={formatDateRelative}
                        onNewTask={() => {
                            alert("UI demo: arahkan ke /w/[slug]/tasks/new");
                        }}
                    />

                    {/* Content */}
                    <div className="p-4 sm:p-6">
                        {/* Title row + scope toggle */}
                        <div className="flex items-center justify-end">
                            <div className="flex flex-col gap-2 items-end w-full lg:w-auto">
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
                                </div>
                            </div>
                        </div>

                        {/* ===================== Main Tabs ===================== */}
                        {mainTab === "overview" && (
                            <IkhtisarSection
                                kpi={kpi}
                                scopedTasks={scopedTasks}
                                workspaces={workspaces}
                                currentUserId={currentUser.id}
                                renderTaskCard={renderTaskCard}
                            />
                        )}

                        {mainTab === "board" && (
                            <BoardSection
                                kanban={kanban}
                                workspaces={workspaces}
                                currentUserId={currentUser.id}
                                getStatusPill={getStatusPill}
                                renderTaskCard={renderTaskCard}
                            />
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}