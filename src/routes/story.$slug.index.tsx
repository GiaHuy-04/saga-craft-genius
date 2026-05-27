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
  Building2,
  Activity,
  ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/story/$slug/")({
  component: StoryHome,
});

function StoryHome() {
  const { slug } = Route.useParams();
  const story = getStory(slug)!;
  const next = Math.max(story.progress, 1);
  const topChars = [...story.characters].sort((a, b) => b.importance - a.importance).slice(0, 4);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-8 py-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl border border-border">
          <div className="absolute inset-0">
            <img src={story.banner} alt="" className="h-full w-full object-cover opacity-25" />
            <div className="absolute inset-0 bg-gradient-to-tr from-background via-background/85 to-transparent" />
          </div>
          <div className="relative flex gap-7 p-8">
            <img
              src={story.cover}
              alt={story.title}
              className="h-52 w-36 shrink-0 rounded-lg object-cover shadow-2xl ring-1 ring-border"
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
              <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {story.altTitle} · {story.author}
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="size-3 fill-accent text-accent" /> {story.rating}
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen className="size-3" /> {story.totalChapters} chương
                </span>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground/85">
                {story.description}
              </p>

              {/* Two clear CTAs */}
              <div className="mt-6 flex items-center gap-3">
                <Link
                  to="/story/$slug/read/$chapter"
                  params={{ slug, chapter: String(next) }}
                  className="group flex items-center gap-3 rounded-lg bg-primary px-5 py-3 shadow-[0_0_24px_oklch(0.82_0.14_200/0.4)] hover:brightness-110"
                >
                  <BookOpen className="size-4 text-primary-foreground" />
                  <div className="text-left">
                    <div className="font-mono text-[9px] uppercase tracking-widest text-primary-foreground/70">
                      Flow đọc
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-primary-foreground">
                      {story.progress > 0 ? `Đọc tiếp · Ch.${next}` : "Bắt đầu đọc"}
                    </div>
                  </div>
                </Link>
                <Link
                  to="/story/$slug/characters"
                  params={{ slug }}
                  className="group flex items-center gap-3 rounded-lg border border-accent/30 bg-accent/10 px-5 py-3 hover:bg-accent/20"
                >
                  <Sparkles className="size-4 text-accent" />
                  <div className="text-left">
                    <div className="font-mono text-[9px] uppercase tracking-widest text-accent/70">
                      Flow tra cứu
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-accent">
                      Khám phá AI Atlas
                    </div>
                  </div>
                </Link>
                <Link
                  to="/admin/ai/$slug"
                  params={{ slug }}
                  className="group flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-5 py-3 hover:bg-destructive/20"
                >
                  <ShieldCheck className="size-4 text-destructive" />
                  <div className="text-left">
                    <div className="font-mono text-[9px] uppercase tracking-widest text-destructive/80">
                      Admin · Quản trị AI
                    </div>
                    <div className="text-xs font-bold uppercase tracking-wider text-destructive">
                      Mở AI Intelligence Hub
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <section className="mt-6 grid grid-cols-4 gap-px overflow-hidden rounded-xl border border-border bg-border">
          <Stat label="Nhân vật" value={story.characters.length} />
          <Stat label="Tông môn" value={story.sects.length} />
          <Stat label="Quan hệ" value={story.relations.length} />
          <Stat label="Tiến độ" value={`${Math.round((story.progress / story.totalChapters) * 100)}%`} />
        </section>

        {/* Quick access grid */}
        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <ExploreCard
            to={`/story/${slug}/characters`}
            icon={<Users className="size-5" />}
            title="Hệ thống nhân vật"
            desc={`${story.characters.length} nhân vật — hồ sơ, quan hệ, dòng thời gian, AI dự đoán.`}
            preview={
              <div className="flex -space-x-2">
                {topChars.map((c) => (
                  <div
                    key={c.id}
                    className="grid size-9 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary ring-2 ring-panel"
                  >
                    {c.avatar ? (
                      <img src={c.avatar} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-bold">{c.name[0]}</span>
                    )}
                  </div>
                ))}
              </div>
            }
          />
          <ExploreCard
            to={`/story/${slug}/sects`}
            icon={<Building2 className="size-5" />}
            title="Tông môn & Thế lực"
            desc={`${story.sects.length} tông môn — chính tà, lãnh thổ, thành viên.`}
            preview={
              <div className="flex flex-wrap gap-1">
                {story.sects.slice(0, 4).map((s) => (
                  <span
                    key={s.id}
                    className={`rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      s.alignment === "Chính"
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : s.alignment === "Tà"
                          ? "border-destructive/40 bg-destructive/10 text-destructive"
                          : "border-border bg-background/50 text-muted-foreground"
                    }`}
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            }
          />
          <ExploreCard
            to={`/story/${slug}/graph`}
            icon={<Network className="size-5" />}
            title="Đồ thị quan hệ"
            desc="Xem ai liên kết với ai — sư phụ, đồng minh, kẻ thù."
          />
          <ExploreCard
            to={`/story/${slug}/map`}
            icon={<Map className="size-5" />}
            title="Bản đồ thế giới"
            desc="Địa điểm, tuyến hành trình, ảnh hưởng môn phái."
          />
        </section>

        {/* AI summary */}
        <section className="mt-6 rounded-xl border border-accent/20 bg-accent/5 p-6">
          <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
            <Sparkles className="size-3" /> AI tóm tắt arc hiện tại
          </div>
          <p className="text-sm italic leading-relaxed text-foreground/90">
            Arc 1 — <b>Thất Huyền Môn</b>: Hàn Lập rời thôn, được Mặc Đại Phu thu nhận, phát hiện
            Bình Thần Bí. Sau khi đột phá Trúc Cơ, đối mặt nguy cơ từ Thiên Khuyết Lão Tổ.
          </p>
        </section>

        {/* Chapters preview */}
        <section className="mt-6 rounded-xl border border-border bg-panel/40 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              <BookOpen className="size-3" /> Mục lục chương · Flow đọc
            </div>
            <Link
              to="/story/$slug/read/$chapter"
              params={{ slug, chapter: "1" }}
              className="text-[10px] text-primary hover:underline"
            >
              Mở trình đọc →
            </Link>
          </div>
          <div className="grid gap-1 md:grid-cols-2">
            {story.chapters.map((c) => (
              <Link
                key={c.no}
                to="/story/$slug/read/$chapter"
                params={{ slug, chapter: String(c.no) }}
                className="group flex items-center justify-between rounded-md border border-transparent px-3 py-2 hover:border-border hover:bg-background/40"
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
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-panel p-4">
      <div className="font-display text-2xl font-bold text-foreground">{value}</div>
      <div className="mt-0.5 text-[9px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
    </div>
  );
}

function ExploreCard({
  to,
  icon,
  title,
  desc,
  preview,
}: {
  to: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  preview?: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className="group relative flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-panel/40 p-5 transition-all hover:border-accent/40 hover:bg-panel"
    >
      <div className="flex items-center justify-between">
        <div className="grid size-10 place-items-center rounded-lg bg-accent/10 text-accent">
          {icon}
        </div>
        <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-accent" />
      </div>
      <div>
        <div className="font-display text-lg font-bold">{title}</div>
        <div className="mt-1 text-xs text-muted-foreground">{desc}</div>
      </div>
      {preview && <div className="mt-1">{preview}</div>}
    </Link>
  );
}
