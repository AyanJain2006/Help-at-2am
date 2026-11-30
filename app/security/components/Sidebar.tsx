
"use client";

import Link from "next/link";

export type SecurityTab = "overview" | "requests" | "history";

export type SecurityUser = {
  username: string;
  name: string;
  role: string;
};

type SidebarProps = {
  activeTab: SecurityTab;
  onTabChange: (tab: SecurityTab) => void;
  openCount?: number;
  resolvedCount?: number;
  user?: SecurityUser | null;
  onLogout?: () => void;
};

export default function Sidebar({
  activeTab,
  onTabChange,
  openCount = 0,
  resolvedCount = 0,
  user,
  onLogout,
}: SidebarProps) {
  const navItems: {
    id: SecurityTab;
    label: string;
    icon: string;
    badge?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: "▦" },
    {
      id: "requests",
      label: "Emergency Requests",
      icon: "◉",
      badge: openCount,
    },
    {
      id: "history",
      label: "Response History",
      icon: "◷",
      badge: resolvedCount,
    },
  ];

  return (
    <aside className="flex flex-col border-r border-slate-200 bg-[#F5F8FA] p-5 text-slate-800 md:min-h-screen md:w-64 md:shrink-0">

      {/* Logo and Brand */}
      <Link href="/" className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#527FA3] to-[#438F96] text-xl font-bold text-white shadow-sm">
          +
        </div>

        <div>
          <h1 className="font-bold tracking-tight text-slate-800">
            Campus Shield
          </h1>
          <p className="text-xs text-slate-500">
            Security Response
          </p>
        </div>
      </Link>

      {/* Navigation */}
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
        Workspace
      </p>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`flex w-full items-center rounded-xl px-4 py-3 text-left transition ${
                isActive
                  ? "border border-blue-100 bg-[#EAF1FF] font-semibold text-[#416B9B]"
                  : "text-slate-600 hover:bg-[#EAF4F1] hover:text-[#438F80]"
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="ml-2 rounded-full bg-slate-200/80 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {item.badge}
                </span>
              )}
              {isActive && (
                <span className="ml-2 h-2 w-2 rounded-full bg-[#6B91C5]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Portal Links */}
      <p className="mb-3 mt-8 text-xs font-semibold uppercase tracking-widest text-slate-400">
        Portals
      </p>

      <div className="space-y-1.5">
        <Link
          href="/"
          className="flex items-center rounded-xl px-4 py-2.5 text-sm text-slate-600 transition hover:bg-white hover:text-slate-900"
        >
          <span className="mr-3 text-base">⌂</span>
          Home Dashboard
        </Link>
        <Link
          href="/student"
          className="flex items-center rounded-xl px-4 py-2.5 text-sm text-slate-600 transition hover:bg-white hover:text-slate-900"
        >
          <span className="mr-3 text-base">＋</span>
          Student Portal
        </Link>
      </div>

      {/* Demo Environment & Officer Info */}
      <div className="mt-auto space-y-3 pt-10">
        {user && (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-xs font-semibold text-slate-800">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-500">
              {user.role} (@{user.username})
            </p>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="mt-3 w-full rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Logout
              </button>
            )}
          </div>
        )}

        <div className="rounded-xl border border-[#DCEBE8] bg-gradient-to-br from-[#EAF5F5] to-[#EFF3FA] p-4">
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#5B9C91]" />
            <p className="text-sm font-semibold text-slate-800">
              Demo environment
            </p>
          </div>

          <p className="text-xs leading-5 text-slate-500">
            All requests are simulated. No real emergency
            services are connected.
          </p>
        </div>
      </div>

    </aside>
  );
}
