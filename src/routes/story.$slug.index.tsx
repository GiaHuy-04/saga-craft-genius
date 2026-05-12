import { createFileRoute, Link } from "@tanstack/react-router";
import { getStory } from "@/data/stories";
import {
  BookOpen,
  Star,
  Users,
  Network,
  Map,
  Sparkles,
  ChevronRight,
  Clock,
} from "lucide-react";

export const Route = createFileRoute("/story/$slug/")({
  component: StoryHome,
});

function StoryHome() {
  const { slug } = Route.useParams();
  const story = getStory(slug)!;
  const next = Math.max(story.progress, 1);

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border">
        <div className="absolute inset-0">
          <img src={story.banner} alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/80 to-transparent" />
        </div>
        <div className="relative flex gap-7 p-8">
          <img
            src={story.cover}
            alt={story.title}
            className="h-56 w-40 shrink-0 rounded-lg object-cover shadow-2xl ring-1 ring-border"
          />
          <div className="flex-1">
            <div className="flex flex-wrap gap-1.5">
              {story.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary"
                >
                  {g}
                </span>
              ))}
            </div>
            <h1 className="mt-3 font-display text-4xl font-bold leading-tight">{story.title}</h1>
            <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              {story.altTitle} · {story.author}
            </div>
            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Star className="size-3 fill-accent text-accent" /> {story.rating}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="size-3" /> {story.totalChapters} chương
              </span>
              <span className="flex items-center gap-1">
                <Clock className="size-3" /> {story.status === "completed" ? "Đã hoàn" : "Đang ra"}
              </span>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground/85">
              {story.description}
            </p>
            <div className="mt-6 flex items-center gap-2">
              <Link
                to="/story/$slug/read/$chapter"
                params={{ slug, chapter: String(next) }}
                className="flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-[0_0_18px_oklch(0.82_0.14_200/0.4)] hover:brightness-110"
              >
                <BookOpen className="size-3.5" />
                {story.progress > 0 ? `Đọc tiếp Ch.${next}` : "Bắt đầu đọc"}
              </Link>
              <Link
                to="/story/$slug/graph"
                params={{ slug }}
                className="flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-xs font-medium hover:border-accent/40 hover:text-accent"
              >
                <Network className="size-3.5" /> Graph
              </Link>
              <Link
                to="/story/$slug/map"
                params={{ slug }}
                className="flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-xs font-medium hover:border-accent/40 hover:text-accent"
              >
                <Map className="size-3.5" /> Bản đồ
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* AI Arc summary */}
      <section className="mt-8 rounded-xl border border-accent/20 bg-accent/5 p-6">
        <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
          <Sparkles className="size-3" /> AI tóm tắt arc hiện tại
        </div>
        <p className="text-sm italic leading-relaxed text-foreground/90">
          Arc 1 — <b>Thất Huyền Môn</b>: Hàn Lập rời thôn quê, được Mặc Đại Phu thu nhận và phát
          hiện Bình Thần Bí. Sau khi đột phá Trúc Cơ, hắn đối mặt nguy cơ từ Thiên Khuyết Lão Tổ.
          Tâm điểm: tích luỹ pháp bảo, mở rộng quan hệ, bước đầu cảnh giác giang hồ.
        </p>
      </section>

      {/* Tabs grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Chapters */}
        <section className="lg:col-span-2 rounded-xl border border-border bg-panel/40 p-6">
          <SectionTitle icon={<BookOpen className="size-3" />}>Mục lục chương</SectionTitle>
          <div className="space-y-1">
            {story.chapters.map((c) => (
              <Link
                key={c.no}
                to="/story/$slug/read/$chapter"
                params={{ slug, chapter: String(c.no) }}
                className="group flex items-center justify-between rounded-md border border-transparent px-3 py-2.5 hover:border-border hover:bg-background/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Ch.{String(c.no).padStart(3, "0")}
                  </span>
                  <span className="truncate text-sm group-hover:text-primary">{c.title}</span>
                </div>
                <ChevronRight className="size-3.5 text-muted-foreground opacity-0 group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </section>

        {/* Characters */}
        <section className="rounded-xl border border-border bg-panel/40 p-6">
          <SectionTitle icon={<Users className="size-3" />}>Nhân vật chính</SectionTitle>
          <div className="space-y-2">
            {story.characters.slice(0, 5).map((c) => (
              <Link
                key={c.id}
                to="/story/$slug/characters/$id"
                params={{ slug, id: c.id }}
                className="group flex items-center gap-3 rounded-md border border-border bg-background/40 p-2.5 hover:border-primary/40"
              >
                <div className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary">
                  {c.avatar ? (
                    <img src={c.avatar} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="font-display text-sm">{c.name[0]}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold group-hover:text-primary">
                    {c.name}
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground">{c.realm}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function SectionTitle({ children, icon }: { children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
      {icon}
      {children}
    </div>
  );
}
