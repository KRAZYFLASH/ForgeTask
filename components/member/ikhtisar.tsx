import React from "react";

type Kpi = {
    activeTasks: number;
    overdueTasks: number;
    myTasks: number;
    unreadNotifs: number;
};

type Task = {
    id: string;
    title: string;
    workspace: string;
    status: string;
    priority: string;
    assignee: string | null;
    due_at: Date;
};

type Workspace = {
    id: string;
    name: string;
    slug: string;
};

type Props = {
    kpi: Kpi;
    scopedTasks: Task[];
    workspaces: Workspace[];
    currentUserId: string;
    renderTaskCard: (task: Task, wsName: string, mine: boolean) => React.ReactNode;
};

export function IkhtisarSection({ kpi, scopedTasks, workspaces, currentUserId, renderTaskCard }: Props) {
    return (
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
                            const mine = t.assignee === currentUserId;
                            return renderTaskCard(t, wsName, mine);
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
