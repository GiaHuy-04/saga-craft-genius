import { createFileRoute, Link } from "@tanstack/react-router";
import { getStory } from "@/data/stories";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  List,
  Type,
  Sun,
  Moon,
  MapPin,
  User,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AICompanion } from "@/components/AICompanion";

export const Route = createFileRoute("/story/$slug/read/$chapter")({
  component: Reader,
});

function Reader() {
  const { slug, chapter } = Route.useParams();
  const story = getStory(slug)!;
  const idx = story.chapters.findIndex((c) => c.no === Number(chapter));
  const safeIdx = idx === -1 ? 0 : idx;
  const ch = story.chapters[safeIdx];
  const prev = story.chapters[safeIdx - 1];
  const next = story.chapters[safeIdx + 1];

  const [fontSize, setFontSize] = useState(18);
  const [theme, setTheme] = useState<"dark" | "sepia">("dark");
  const [aiOpen, setAiOpen] = useState(false);
  const [selection, setSelection] = useState<string>("");
  const [showSel, setShowSel] = useState(false);
  const [selPos, setSelPos] = useState({ x: 0, y: 0 });

  const appearChars = useMemo(
    () => story.characters.filter((c) => ch.appears.includes(c.id)),
    [ch, story],
  );

  const onMouseUp = (e: React.MouseEvent) => {
    const text = window.getSelection()?.toString().trim();
    if (text && text.length > 3) {
      setSelection(text);
      setSelPos({ x: e.clientX, y: e.clientY });
      setShowSel(true);
    } else {
      setShowSel(false);
    }
  };

  const themeStyles =
    theme === "sepia"
      ? "bg-[oklch(0.94_0.03_75)] text-[oklch(0.25_0.04_60)]"
      : "bg-background text-foreground";

  return (
    <div className="flex h-full overflow-hidden">
      {/* Chapter list rail */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-panel/40 lg:flex">
        <div className="border-b border-border p-4">
          <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
            Mục lục
          </div>
          <div className="mt-1 truncate font-display text-sm font-semibold">{story.title}</div>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {story.chapters.map((c) => (
            <Link
              key={c.no}
              to="/story/$slug/read/$chapter"
              params={{ slug, chapter: String(c.no) }}
              className={`block rounded-md px-3 py-2 text-xs transition-colors ${
                c.no === ch.no
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <div className="font-mono text-[9px] opacity-70">Ch.{c.no}</div>
              <div className="truncate">{c.title}</div>
            </Link>
          ))}
        </div>
      </aside>

      {/* Reader */}
      <main className={`relative flex-1 overflow-y-auto transition-colors ${themeStyles}`}>
        {/* Toolbar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/70 px-6 py-2.5 backdrop-blur">
          <div className="flex items-center gap-2 text-xs">
            <Link
              to="/story/$slug"
              params={{ slug }}
              className="text-muted-foreground hover:text-foreground"
            >
              <List className="size-4" />
            </Link>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Ch. {ch.no}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setFontSize((s) => Math.max(14, s - 1))}
              className="grid size-7 place-items-center rounded border border-border text-xs hover:bg-white/5"
            >
              <Type className="size-3" />−
            </button>
            <span className="font-mono text-[10px] text-muted-foreground">{fontSize}px</span>
            <button
              onClick={() => setFontSize((s) => Math.min(28, s + 1))}
              className="grid size-7 place-items-center rounded border border-border text-xs hover:bg-white/5"
            >
              <Type className="size-3" />+
            </button>
            <button
              onClick={() => setTheme((t) => (t === "dark" ? "sepia" : "dark"))}
              className="grid size-7 place-items-center rounded border border-border hover:bg-white/5"
            >
              {theme === "dark" ? <Sun className="size-3" /> : <Moon className="size-3" />}
            </button>
            <button
              onClick={() => setAiOpen(true)}
              className="flex items-center gap-1.5 rounded border border-accent/30 bg-accent/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-accent hover:bg-accent/20"
            >
              <Sparkles className="size-3" /> AI
            </button>
          </div>
        </div>

        {/* Content */}
        <article
          className="mx-auto max-w-2xl px-8 py-12"
          onMouseUp={onMouseUp}
          style={{ fontSize }}
        >
          <div className="mb-8 text-center">
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] opacity-60">
              Chương {ch.no}
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold">{ch.title}</h1>
          </div>
          <div className="space-y-5 leading-relaxed" style={{ fontFamily: "Georgia, serif" }}>
            {ch.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {/* Nav */}
          <div className="mt-14 flex items-center justify-between border-t border-border pt-6">
            {prev ? (
              <Link
                to="/story/$slug/read/$chapter"
                params={{ slug, chapter: String(prev.no) }}
                className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"
              >
                <ChevronLeft className="size-4" /> Ch.{prev.no} {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                to="/story/$slug/read/$chapter"
                params={{ slug, chapter: String(next.no) }}
                className="flex items-center gap-2 text-xs text-primary hover:underline"
              >
                Ch.{next.no} {next.title} <ChevronRight className="size-4" />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </article>

        {/* Selection popover */}
        {showSel && (
          <button
            onClick={() => {
              setAiOpen(true);
              setShowSel(false);
            }}
            style={{ left: selPos.x, top: selPos.y - 50 }}
            className="fixed z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground shadow-xl"
          >
            <Sparkles className="size-3" /> Hỏi AI về đoạn này
          </button>
        )}
      </main>

      {/* AI sidekick */}
      <aside className="hidden w-80 shrink-0 flex-col border-l border-border bg-panel/40 xl:flex">
        <div className="border-b border-border p-5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
            <Sparkles className="size-3" /> AI Companion
          </div>
          <p className="mt-2 text-xs leading-relaxed text-foreground/85">{ch.summary}</p>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <Block title="Nhân vật xuất hiện" icon={<User className="size-3" />}>
            <div className="space-y-1.5">
              {appearChars.map((c) => (
                <Link
                  key={c.id}
                  to="/story/$slug/characters/$id"
                  params={{ slug, id: c.id }}
                  className="flex items-center gap-2.5 rounded-md border border-border bg-background/40 p-2 hover:border-primary/40"
                >
                  <div className="grid size-7 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary">
                    {c.avatar ? (
                      <img src={c.avatar} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px]">{c.name[0]}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium">{c.name}</div>
                    <div className="font-mono text-[9px] text-muted-foreground">{c.realm}</div>
                  </div>
                </Link>
              ))}
            </div>
          </Block>

          <Block title="Địa điểm" icon={<MapPin className="size-3" />}>
            <Link
              to="/story/$slug/map"
              params={{ slug }}
              className="block rounded-md border border-border bg-background/40 p-2.5 text-xs hover:border-primary/40 hover:text-primary"
            >
              {ch.locations.length} địa điểm — Mở bản đồ →
            </Link>
          </Block>

          <Block title="Hỏi nhanh">
            <button
              onClick={() => setAiOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground hover:brightness-110"
            >
              <Sparkles className="size-3" /> Mở chat AI
            </button>
          </Block>
        </div>
      </aside>

      <AICompanion
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        slug={slug}
        contextChapter={ch.no}
      />
    </div>
  );
}

function Block({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
        {icon}
        {title}
      </div>
      {children}
    </section>
  );
}
