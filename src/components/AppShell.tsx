import { Link, useParams, useRouterState } from "@tanstack/react-router";
import {
  Library,
  BookOpen,
  Users,
  Network,
  Map,
  Sparkles,
  ScrollText,
  LayoutGrid,
  Building2,
  Brain,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { AICompanion } from "./AICompanion";
import { getStory } from "@/data/stories";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [aiOpen, setAiOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  const params = useParams({ strict: false }) as { slug?: string };
  const slug = params.slug;
  const story = slug ? getStory(slug) : undefined;
  const isReading = path.includes("/read/");

  // Two distinct modes: Atlas (explore/AI info) vs Reader (immersive reading)
  const atlasNav = slug
    ? [
        { to: `/story/${slug}`, label: "Tổng quan", icon: LayoutGrid, exact: true },
        { to: `/story/${slug}/characters`, label: "Nhân vật", icon: Users },
        { to: `/story/${slug}/sects`, label: "Tông môn", icon: Building2 },
        { to: `/story/${slug}/graph`, label: "Quan hệ", icon: Network },
        { to: `/story/${slug}/map`, label: "Bản đồ", icon: Map },
        { to: `/story/${slug}/ai`, label: "AI Hub · Admin", icon: Brain, admin: true },
      ]
    : [];

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-border bg-panel/80 px-5 backdrop-blur-xl">
        <div className="flex items-center gap-5">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid size-7 place-items-center rounded-md bg-primary/15 text-primary">
              <Sparkles className="size-4" />
            </div>
            <div>
              <div className="font-display text-sm italic leading-none text-accent">Moonlight</div>
              <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
                {isReading ? "Reader" : "Atlas · AI"}
              </div>
            </div>
          </Link>
          {story && (
            <>
              <div className="h-6 w-px bg-border" />
              <Link
                to="/story/$slug"
                params={{ slug: story.slug }}
                className="flex items-center gap-2 rounded-md px-2 py-1 hover:bg-white/5"
              >
                <img src={story.cover} className="size-7 rounded object-cover" />
                <div className="font-display text-sm font-semibold leading-tight">
                  {story.title}
                </div>
              </Link>
            </>
          )}
        </div>

        {/* Mode-aware nav */}
        {slug && !isReading && (
          <nav className="flex items-center gap-0.5 rounded-full border border-border bg-background/50 p-1">
            {atlasNav.map((it) => {
              const Icon = it.icon;
              const active = it.exact ? path === it.to : path.startsWith(it.to);
              return (
                <Link
                  key={it.to}
                  to={it.to}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                    active
                      ? it.admin
                        ? "bg-destructive text-destructive-foreground"
                        : "bg-primary text-primary-foreground"
                      : it.admin
                        ? "text-destructive hover:bg-destructive/10"
                        : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {it.label}
                </Link>
              );
            })}
          </nav>
        )}

        {!slug && (
          <Link
            to="/"
            className="flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary"
          >
            <Library className="size-3.5" /> Thư viện
          </Link>
        )}

        <div className="flex items-center gap-2">
          {/* Mode switcher: Reading <-> Atlas */}
          {story && (
            <Link
              to={isReading ? "/story/$slug" : "/story/$slug/read/$chapter"}
              params={{
                slug: story.slug,
                chapter: String(Math.max(story.progress, 1)),
              }}
              className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all ${
                isReading
                  ? "border border-border bg-background text-muted-foreground hover:text-foreground"
                  : "bg-primary text-primary-foreground shadow-[0_0_12px_oklch(0.82_0.14_200/0.4)]"
              }`}
            >
              {isReading ? (
                <>
                  <ScrollText className="size-3.5" /> Khám phá
                </>
              ) : (
                <>
                  <BookOpen className="size-3.5" /> Đọc truyện
                </>
              )}
            </Link>
          )}
          <button
            onClick={() => setAiOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-accent ring-1 ring-accent/30 hover:bg-accent/25"
          >
            <Sparkles className="size-3.5" />
            AI
          </button>
          <Link
            to="/admin"
            className="flex items-center gap-1.5 rounded-full bg-destructive/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-destructive ring-1 ring-destructive/30 hover:bg-destructive/25"
            title="Admin · Quản lý truyện · Nạp chương · Dịch"
          >
            <ShieldCheck className="size-3.5" />
            Admin
          </Link>
        </div>
      </header>

      <main className="relative flex-1 overflow-hidden">{children}</main>

      <AICompanion open={aiOpen} onClose={() => setAiOpen(false)} slug={slug} />
    </div>
  );
}
