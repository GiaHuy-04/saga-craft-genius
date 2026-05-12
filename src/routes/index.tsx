import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, BookOpen, Star, Sparkles, TrendingUp } from "lucide-react";
import { useState } from "react";
import { stories } from "@/data/stories";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Moonlight Archive — Thư viện truyện AI" },
      {
        name: "description",
        content:
          "Đọc mọi loại truyện cùng AI: tóm tắt, hồ sơ nhân vật, đồ thị quan hệ, bản đồ thế giới spoiler-safe.",
      },
    ],
  }),
  component: Library,
});

function Library() {
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState<string>("Tất cả");
  const allGenres = ["Tất cả", ...Array.from(new Set(stories.flatMap((s) => s.genres)))];
  const filtered = stories.filter(
    (s) =>
      (genre === "Tất cả" || s.genres.includes(genre)) &&
      (s.title.toLowerCase().includes(q.toLowerCase()) ||
        s.author.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <AppShell>
      <div className="h-full overflow-y-auto">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,oklch(0.82_0.14_200/0.15),transparent_60%)]" />
          <div className="relative mx-auto max-w-6xl px-8 py-12">
            <div className="anim-fade-up">
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                <Sparkles className="size-3 text-accent" />
                Đọc cùng AI · Spoiler-safe · Toàn cảnh
              </div>
              <h1 className="font-display text-5xl font-bold leading-tight tracking-tight">
                Mọi bộ truyện, <span className="italic text-accent">một bản đồ tri thức.</span>
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Thư viện truyện thông minh — AI tự fill nhân vật, địa điểm, quan hệ và dòng thời gian.
                Bạn chỉ cần đọc.
              </p>
            </div>

            <div className="mt-7 flex max-w-xl items-center gap-2 rounded-full border border-border bg-panel/80 px-4 py-2.5 backdrop-blur">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Tìm truyện hoặc tác giả..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {allGenres.map((g) => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition-all ${
                    genre === g
                      ? "border-primary/40 bg-primary/15 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Continue reading */}
        <section className="mx-auto max-w-6xl px-8 py-8">
          <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            <TrendingUp className="size-3" /> Đang đọc
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => (
              <StoryCard key={s.slug} story={s} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function StoryCard({ story }: { story: (typeof stories)[number] }) {
  const pct = Math.round((story.progress / story.totalChapters) * 1000) / 10;
  return (
    <Link
      to="/story/$slug"
      params={{ slug: story.slug }}
      className="group relative flex gap-4 overflow-hidden rounded-xl border border-border bg-panel/60 p-4 transition-all hover:border-primary/40 hover:bg-panel"
    >
      <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-md bg-background">
        <img
          src={story.cover}
          alt={story.title}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/80 to-transparent p-1.5">
          <div className="flex items-center gap-1 text-[9px] text-foreground">
            <Star className="size-2.5 fill-accent text-accent" />
            {story.rating}
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="font-display text-lg font-bold leading-tight text-foreground group-hover:text-primary">
          {story.title}
        </div>
        <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{story.author}</div>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {story.description}
        </p>
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span className="font-mono">
              Ch. {story.progress}/{story.totalChapters}
            </span>
            <span>{pct}%</span>
          </div>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-background">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent"
              style={{ width: `${Math.max(pct, 2)}%` }}
            />
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-primary">
            <BookOpen className="size-3" />
            {story.progress > 0 ? "Tiếp tục đọc" : "Bắt đầu"} →
          </div>
        </div>
      </div>
    </Link>
  );
}
