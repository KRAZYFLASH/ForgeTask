import Link from "next/link";

type Role = "OWNER" | "MEMBER" | "VIEWER";

type User = {
    name: string;
    email: string;
    system_role: string;
};

type Props = {
    currentUser: User;
    currentRole: Role;
    getRolePill: (role: Role) => string;
};

function NavItem({ href, label, active }: { href: string; label: string; active?: boolean }) {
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

export function NavSide({ currentUser, currentRole, getRolePill }: Props) {
    return (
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
                <NavItem href="/" label="My Tasks" active />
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
    );
}
