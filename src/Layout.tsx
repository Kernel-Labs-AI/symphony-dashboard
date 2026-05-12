import { NavLink } from "react-router-dom";
import type { ReactNode } from "react";
import { useConfig } from "./useConfig";

export default function Layout({ children, generatedAt, onRefresh, refreshing }: {
  children: ReactNode;
  generatedAt?: string | null;
  onRefresh?: () => void;
  refreshing?: boolean;
}) {
  const { project_name } = useConfig();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-6">
          <div className="font-semibold tracking-tight">
            <span className="text-zinc-400">{project_name}</span>
            <span className="text-zinc-500 mx-1">/</span>
            <span>symphony</span>
          </div>
          <nav className="flex gap-1 text-sm">
            <Tab to="/">Live</Tab>
            <Tab to="/usage">Usage</Tab>
          </nav>
          <div className="ml-auto flex items-center gap-3 text-xs text-zinc-500">
            {generatedAt && <span>updated {new Date(generatedAt).toLocaleTimeString("en-US", { hour12: false })}</span>}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={refreshing}
                className="px-2.5 py-1 rounded border border-zinc-700 hover:border-zinc-500 disabled:opacity-50 text-zinc-300"
              >
                {refreshing ? "refreshing…" : "refresh"}
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-7xl w-full mx-auto px-6 py-6 flex-1">{children}</main>
    </div>
  );
}

function Tab({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `px-3 py-1.5 rounded transition ${
          isActive ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:text-zinc-200"
        }`
      }
    >
      {children}
    </NavLink>
  );
}
