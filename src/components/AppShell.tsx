import { Link, useParams, useRouterState } from "@tanstack/react-router";
import { Library, BookOpen, Users, Network, Map, Sparkles, ScrollText } from "lucide-react";
import { useState } from "react";
import { AICompanion } from "./AICompanion";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [aiOpen, setAiOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const params = useParams({ strict: false }) as { slug?: string };
  const slug = params.slug;

  const navItems = slug
    ? [
        { to: `/`, label: "Thư viện", icon: Library, match: path === "/" },
        { to: `/story/${slug}`, label: "Truyện", icon: ScrollText, match: path === `/story/${slug}` },
        {
          to: `/story/${slug}/read/1`,
          label: "Đọc",
          icon: BookOpen,
          match: path.includes("/read/"),
        },
        {
          to: `/story/${slug}/characters/han-lap`,
          label: "Nhân vật",
          icon: Users,
          match: path.includes("/characters/"),
        },
        {
          to: `/story/${slug}/graph`,
          label: "Quan hệ",
          icon: Network,
          match: path.endsWith("/graph"),
        },
        { to: `/story/${slug}/map`, label: "Bản đồ", icon: Map, match: path.endsWith("/map") },
      ]
    : [{ to: "/", label: "Thư viện", icon: Library, match: true }];

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-border bg-panel/80 px-5 backdrop-blur-xl">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid size-7 place-items-center rounded-md bg-primary/15 text-primary">
            <Sparkles className="size-4" />
          </div>
          <div>
            <div className="font-display text-sm italic leading-none text-accent">Moonlight</div>
            <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
              Archive · AI Reader
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-0.5 rounded-full border border-border bg-background/50 p-1">
          {navItems.map((it) => {
            const Icon = it.icon;
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                  it.match
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                {it.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setAiOpen(true)}
          className="flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-accent ring-1 ring-accent/30 transition-all hover:bg-accent/25"
        >
          <Sparkles className="size-3.5" />
          Hỏi AI
        </button>
      </header>

      <main className="relative flex-1 overflow-hidden">{children}</main>

      <AICompanion open={aiOpen} onClose={() => setAiOpen(false)} slug={slug} />
    </div>
  );
}
