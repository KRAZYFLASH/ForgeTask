import React, { RefObject } from "react";
import Link from "next/link";

type Role = "OWNER" | "MEMBER" | "VIEWER";

type Workspace = {
    id: string;
    name: string;
    slug: string;
    ownerName: string;
};

type NotificationItem = {
    id: string;
    message: string;
    workspace: string;
    read: boolean;
    created_at: Date;
};

type Kpi = {
    unreadNotifs: number;
};

type Props = {
    search: string;
    onSearchChange: (value: string) => void;
    currentWorkspace?: Workspace;
    currentRole: Role;
    memberships: Record<string, Role>;
    getRolePill: (role: Role) => string;
    dropdownOpen: boolean;
    setDropdownOpen: (value: boolean) => void;
    dropdownRef: RefObject<HTMLDivElement>;
    workspaces: Workspace[];
    selectedWorkspace: string;
    setSelectedWorkspace: (slug: string) => void;
    notificationOpen: boolean;
    setNotificationOpen: (value: boolean) => void;
    notificationRef: RefObject<HTMLDivElement>;
    kpi: Kpi;
    recentNotifications: NotificationItem[];
    formatDateRelative: (date: Date) => string;
    onNewTask: () => void;
};

function SmallIconButton({ title, children, onClick }: { title: string; children: React.ReactNode; onClick?: () => void }) {
    return (
        <button
            type="button"
            title={title}
            onClick={onClick}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
        >
            {children}
        </button>
    );
}

export function NavTop({
    search,
    onSearchChange,
    currentWorkspace,
    currentRole,
    memberships,
    getRolePill,
    dropdownOpen,
    setDropdownOpen,
    dropdownRef,
    workspaces,
    selectedWorkspace,
    setSelectedWorkspace,
    notificationOpen,
    setNotificationOpen,
    notificationRef,
    kpi,
    recentNotifications,
    formatDateRelative,
    onNewTask,
}: Props) {
    return (
        <header className="h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1">
                <div className="relative w-full max-w-xl">
                    <input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search tasks..."
                        className="w-full h-10 pl-10 pr-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">⌕</span>
                </div>

                {/* <div className="relative hidden lg:block" ref={dropdownRef}>
                    <button
                        onClick={() => setDropdownOpen(!dropdownOpen)}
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
                                const role = memberships[ws.slug] ?? "MEMBER";
                                return (
                                    <button
                                        key={ws.id}
                                        onClick={() => {
                                            setSelectedWorkspace(ws.slug);
                                            setDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${ws.slug === selectedWorkspace ? "bg-blue-50" : ""}`}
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
                </div> */}
            </div>

            <div className="flex items-center gap-2">
                <SmallIconButton title="Refresh (placeholder)">↻</SmallIconButton>

                <div className="relative" ref={notificationRef}>
                    <SmallIconButton title="Notifikasi" onClick={() => setNotificationOpen(!notificationOpen)}>
                        <span>🔔</span>
                    </SmallIconButton>
                    {kpi.unreadNotifs > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                            {kpi.unreadNotifs}
                        </span>
                    )}

                    {notificationOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                            <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                                <div className="text-sm font-semibold text-gray-900">Notifikasi</div>
                                <Link
                                    href="/notifications"
                                    className="text-xs text-blue-600 hover:text-blue-700"
                                    onClick={() => setNotificationOpen(false)}
                                >
                                    Lihat semua
                                </Link>
                            </div>
                            <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
                                {recentNotifications.slice(0, 6).map((n) => (
                                    <div key={n.id} className={`p-3 space-y-1 ${n.read ? "bg-white" : "bg-blue-50"}`}>
                                        <div className={`text-sm ${n.read ? "text-gray-700" : "text-gray-900 font-semibold"}`}>
                                            {n.message}
                                        </div>
                                        <div className="text-xs text-gray-500 flex items-center gap-2">
                                            <span>{workspaces.find((w) => w.slug === n.workspace)?.name ?? n.workspace}</span>
                                            <span>•</span>
                                            <span>{formatDateRelative(n.created_at)}</span>
                                        </div>
                                    </div>
                                ))}
                                {recentNotifications.length === 0 && (
                                    <div className="p-3 text-xs text-gray-500">Tidak ada notifikasi</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* <button
                    type="button"
                    className="ml-2 h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2"
                    title="New task (placeholder link)"
                    onClick={onNewTask}
                >
                    New task <span className="text-white/90">＋</span>
                </button> */}

                <div className="ml-2 hidden sm:flex items-center gap-2 pl-3 border-l border-gray-200">
                    <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                        {currentWorkspace?.name?.charAt(0) ?? "?"}
                    </div>
                </div>
            </div>
        </header>
    );
}
