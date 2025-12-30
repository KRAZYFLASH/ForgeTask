import React from "react";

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

type Kanban = {
    TODO: Task[];
    IN_PROGRESS: Task[];
    DONE: Task[];
};

type Props = {
    kanban: Kanban;
    workspaces: Workspace[];
    currentUserId: string;
    getStatusPill: (status: string) => string;
    renderTaskCard: (task: Task, wsName: string, mine: boolean) => React.ReactNode;
};

export function BoardSection({ kanban, workspaces, currentUserId, getStatusPill, renderTaskCard }: Props) {
    return (
        <div className="mt-6 grid grid-cols-1 xl:grid-cols-4 gap-6">
            <section className="xl:col-span-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[
                        { key: "TODO", label: "To do", addColor: "text-blue-700 hover:text-blue-800" },
                        { key: "IN_PROGRESS", label: "In progress", addColor: "text-amber-800 hover:text-amber-900" },
                        { key: "DONE", label: "Done", addColor: "text-rose-700 hover:text-rose-800" },
                    ].map((column) => {
                        const tasks = kanban[column.key as keyof Kanban];
                        return (
                            <div key={column.key} className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusPill(column.key)}`}>
                                            {column.label}
                                        </span>
                                        <span className="text-xs font-bold text-gray-700">{tasks.length}</span>
                                    </div>
                                    <button type="button" className={`text-xs font-semibold ${column.addColor}`} title="Add (placeholder)">
                                        + Add
                                    </button>
                                </div>

                                <div className="mt-4 space-y-3">
                                    {tasks.slice(0, 4).map((t) => {
                                        const wsName = workspaces.find((w) => w.slug === t.workspace)?.name ?? t.workspace;
                                        const mine = t.assignee === currentUserId;
                                        return renderTaskCard(t, wsName, mine);
                                    })}
                                    {tasks.length > 4 && (
                                        <div className="text-xs text-gray-600 text-center">+{tasks.length - 4} lagi</div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}
