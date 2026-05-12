import { createFileRoute, Link } from "@tanstack/react-router";
import { getCharacter, getStory } from "@/data/stories";
import {
  Sparkles,
  Sword,
  Gem,
  Network,
  ScrollText,
  Activity,
  MessageSquare,
  Users,
  BookOpen,
  Shield,
  Building2,
  Star,
  Flame,
} from "lucide-react";

export const Route = createFileRoute("/story/$slug/characters/$id")({
  component: CharacterPage,
});

function CharacterPage() {
  const { slug, id } = Route.useParams();
  const story = getStory(slug)!;
  const c = getCharacter(slug, id);
  if (!c)
    return (
      <div className="grid h-full place-items-center text-muted-foreground">
        Không tìm thấy nhân vật.
      </div>
    );

  const relations = story.relations
    .filter((r) => r.from === id || r.to === id)
    .map((r) => {
      const otherId = r.from === id ? r.to : r.from;
      const other = story.characters.find((x) => x.id === otherId)!;
      return { ...r, other };
    })
    .sort((a, b) => Math.abs(b.strength) - Math.abs(a.strength));

  const sects = story.sects.filter((s) => c.affiliations.includes(s.id));

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-8 py-8">
        {/* Header card */}
        <header className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-[280px_1fr]">
          {/* Portrait side */}
          <div className="relative bg-panel">
            <div className="aspect-[3/4] w-full overflow-hidden">
              {c.avatar ? (
                <img src={c.avatar} alt={c.name} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary/20 to-accent/10">
                  <span className="font-display text-7xl text-primary">{c.name[0]}</span>
                </div>
              )}
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/95 via-background/60 to-transparent p-4">
              <div className="flex items-center gap-2">
                <span
                  className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    c.status === "active"
                      ? "bg-primary/20 text-primary"
                      : c.status === "dead"
                        ? "bg-destructive/20 text-destructive"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      c.status === "active"
                        ? "bg-primary"
                        : c.status === "dead"
                          ? "bg-destructive"
                          : "bg-muted-foreground"
                    } ${c.status === "active" ? "pulse-pin" : ""}`}
                  />
                  {c.status === "active" ? "Hoạt động" : c.status === "dead" ? "Đã chết" : "Không rõ"}
                </span>
              </div>
            </div>
          </div>

          {/* Info side */}
          <div className="bg-panel p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                  <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-primary">
                    {c.role}
                  </span>
                  ID: CHAR_{c.id.toUpperCase().replace(/-/g, "_")}
                </div>
                <h1 className="mt-2 font-display text-5xl font-bold leading-none">{c.name}</h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/85">
                  {c.intro}
                </p>
              </div>
              <button className="grid size-8 shrink-0 place-items-center rounded-md border border-border text-muted-foreground hover:text-accent">
                <Star className="size-3.5" />
              </button>
            </div>

            {/* Stat row */}
            <div className="mt-5 grid grid-cols-5 gap-px overflow-hidden rounded-lg border border-border bg-border">
              <StatCell
                icon={<MessageSquare className="size-3" />}
                label="Mentions"
                value={c.mentions.toLocaleString()}
              />
              <StatCell
                icon={<Users className="size-3" />}
                label="Relations"
                value={String(relations.length)}
              />
              <StatCell
                icon={<BookOpen className="size-3" />}
                label="First app."
                value={`Ch.${c.appearsCh}`}
              />
              <StatCell
                icon={<Activity className="size-3" />}
                label="Cảnh giới"
                value={c.realm}
              />
              <StatCell
                icon={<Flame className="size-3" />}
                label="Importance"
                value={`${c.importance}/10`}
              />
            </div>

            {/* Aliases */}
            {c.aliases.length > 0 && (
              <div className="mt-4">
                <div className="mb-1.5 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  Bí danh / Danh xưng
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.aliases.map((a) => (
                    <span
                      key={a}
                      className="rounded-full border border-border bg-background/40 px-2.5 py-0.5 text-[11px]"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quick actions */}
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/story/$slug/graph"
                params={{ slug }}
                search={{ focus: c.id } as any}
                className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground hover:brightness-110"
              >
                <Network className="size-3" /> Mở trong Graph
              </Link>
              <Link
                to="/story/$slug/read/$chapter"
                params={{ slug, chapter: String(c.appearsCh) }}
                className="flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-[11px] hover:border-primary/40 hover:text-primary"
              >
                <ScrollText className="size-3" /> Mở chương xuất hiện
              </Link>
            </div>
          </div>
        </header>

        {/* Two column body */}
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Left: details */}
          <div className="space-y-6 lg:col-span-2">
            {/* Quan hệ nổi bật */}
            <section className="rounded-xl border border-border bg-panel/40 p-6">
              <SectionTitle icon={<Users className="size-3" />}>Quan hệ nổi bật</SectionTitle>
              <div className="space-y-2.5">
                {relations.map((r, i) => (
                  <Link
                    key={i}
                    to="/story/$slug/characters/$id"
                    params={{ slug, id: r.other.id }}
                    className="group block"
                  >
                    <div className="mb-1 flex items-center gap-3">
                      <div className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary ring-1 ring-border">
                        {r.other.avatar ? (
                          <img src={r.other.avatar} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-[11px] font-bold">{r.other.name[0]}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-sm font-semibold group-hover:text-primary">
                            {r.other.name}
                          </div>
                          <div
                            className={`font-mono text-[11px] font-bold ${
                              r.strength > 0 ? "text-primary" : "text-destructive"
                            }`}
                          >
                            {r.strength > 0 ? "+" : ""}
                            {r.strength.toFixed(2)}
                          </div>
                        </div>
                        <div className="text-[10px] text-muted-foreground">{r.label}</div>
                      </div>
                    </div>
                    <div className="ml-11 h-1 overflow-hidden rounded-full bg-background">
                      <div
                        className={`h-full ${r.strength > 0 ? "bg-primary" : "bg-destructive"}`}
                        style={{ width: `${Math.abs(r.strength) * 100}%` }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Timeline */}
            <section className="rounded-xl border border-border bg-panel/40 p-6">
              <SectionTitle icon={<ScrollText className="size-3" />}>Dòng sự kiện</SectionTitle>
              <ol className="relative space-y-5 border-l border-border pl-5">
                {c.timeline.map((t) => (
                  <li key={t.ch} className="relative">
                    <span className="absolute -left-[26px] top-1 grid size-3 place-items-center rounded-full bg-primary ring-4 ring-panel" />
                    <div className="flex items-baseline gap-3">
                      {t.age && (
                        <span className="font-mono text-[10px] text-accent">{t.age}</span>
                      )}
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Chương {t.ch}
                      </span>
                    </div>
                    <div className="mt-0.5 text-sm font-semibold">{t.title}</div>
                    {t.note && (
                      <div className="text-xs text-muted-foreground">{t.note}</div>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Right: AI + meta */}
          <div className="space-y-6">
            {/* AI insight */}
            <section className="rounded-xl border border-accent/20 bg-accent/5 p-5">
              <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                <Sparkles className="size-3" /> Nhận định AI
              </div>
              <div className="space-y-2.5">
                <Insight
                  icon={<Shield className="size-3" />}
                  label="Khả năng sống sót"
                  value={`${Math.round(c.ai.survival * 100)}%`}
                />
                <Insight
                  icon={<Flame className="size-3" />}
                  label="Mức độ đe doạ"
                  value={`${Math.round(c.ai.threat * 100)}%`}
                />
                <Insight
                  icon={<Activity className="size-3" />}
                  label="Cung bậc"
                  value={c.ai.arc}
                />
              </div>
              <p className="mt-4 border-t border-accent/20 pt-3 text-xs italic leading-relaxed text-foreground/90">
                "{c.ai.insight}"
              </p>
            </section>

            {/* Tông môn */}
            {sects.length > 0 && (
              <section className="rounded-xl border border-border bg-panel/40 p-5">
                <SectionTitle icon={<Building2 className="size-3" />}>Tông môn</SectionTitle>
                <div className="space-y-2">
                  {sects.map((s) => (
                    <Link
                      key={s.id}
                      to="/story/$slug/sects/$id"
                      params={{ slug, id: s.id }}
                      className="group flex items-center justify-between rounded-md border border-border bg-background/40 p-2.5 hover:border-primary/40"
                    >
                      <div>
                        <div className="text-sm font-semibold group-hover:text-primary">
                          {s.name}
                        </div>
                        <div className="font-mono text-[9px] uppercase text-muted-foreground">
                          {s.type} · {s.region}
                        </div>
                      </div>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          s.alignment === "Chính"
                            ? "border-primary/30 bg-primary/10 text-primary"
                            : s.alignment === "Tà"
                              ? "border-destructive/40 bg-destructive/10 text-destructive"
                              : "border-border text-muted-foreground"
                        }`}
                      >
                        {s.alignment}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Skills */}
            <section className="rounded-xl border border-border bg-panel/40 p-5">
              <SectionTitle icon={<Sword className="size-3" />}>Công pháp</SectionTitle>
              <ul className="space-y-1.5">
                {c.skills.map((s) => (
                  <li
                    key={s}
                    className="rounded-md border border-border bg-background/40 px-3 py-1.5 text-xs"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </section>

            {/* Artifacts */}
            <section className="rounded-xl border border-border bg-panel/40 p-5">
              <SectionTitle icon={<Gem className="size-3" />}>Pháp bảo</SectionTitle>
              <ul className="space-y-1.5">
                {c.artifacts.length ? (
                  c.artifacts.map((a) => (
                    <li
                      key={a}
                      className="rounded-md border border-accent/20 bg-accent/5 px-3 py-1.5 text-xs text-accent"
                    >
                      {a}
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-muted-foreground">Chưa có pháp bảo nổi bật.</li>
                )}
              </ul>
            </section>
          </div>
        </div>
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

function StatCell({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-panel p-3">
      <div className="flex items-center gap-1 text-[9px] uppercase tracking-widest text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-1 truncate font-display text-sm font-bold">{value}</div>
    </div>
  );
}

function Insight({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-md border border-accent/20 bg-background/40 px-3 py-2">
      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="text-xs font-bold text-accent">{value}</div>
    </div>
  );
}
