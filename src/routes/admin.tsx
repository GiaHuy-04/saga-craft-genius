import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { Brain, Database, FileUp, Languages, LayoutDashboard, Library, ShieldCheck, Sparkles } from "lucide-react";
import { adminStore } from "@/stores/adminStore";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { to: "/admin/stories", label: "Truyện & Chương", icon: Library },
  { to: "/admin/upload", label: "Nạp văn bản", icon: FileUp },
  { to: "/admin/translate", label: "Dịch truyện", icon: Languages },
  { to: "/admin/ai", label: "AI Hub", icon: Brain },
];

function AdminLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-destructive/30 bg-destructive/5 px-5">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid size-7 place-items-center rounded-md bg-destructive/15 text-destructive">
              <ShieldCheck className="size-4" />
            </div>
            <div>
              <div className="font-display text-sm italic leading-none text-destructive">Admin Console</div>
              <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
                Moonlight · Quản trị nội dung
              </div>
            </div>
          </Link>
          <div className="h-6 w-px bg-border" />
          <nav className="flex items-center gap-0.5 rounded-full border border-border bg-background/50 p-1">
            {NAV.map((n) => {
              const Icon = n.icon;
              const active = n.exact ? pathname === n.to : pathname.startsWith(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                    active
                      ? "bg-destructive text-destructive-foreground"
                      : "text-destructive/80 hover:bg-destructive/10"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (confirm("Khôi phục dữ liệu mẫu? Mọi thay đổi sẽ bị mất.")) adminStore.reset();
            }}
            className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
          >
            <Database className="size-3.5" /> Reset mock data
          </button>
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-accent ring-1 ring-accent/30 hover:bg-accent/25"
          >
            <Sparkles className="size-3.5" />
            Thoát admin
          </Link>
        </div>
      </header>

      <main className="relative flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
