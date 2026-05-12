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
  Quote,
  MapPin,
  Target,
  AlertTriangle,
  Leaf,
  Crown,
  Compass,
  BarChart3,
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
    .filter((r) => r.other)
    .sort((a, b) => Math.abs(b.strength) - Math.abs(a.strength));

  const sects = story.sects.filter((s) => c.affiliations.includes(s.id));
  const arcs =
    c.mentionsByArc ??
    [
      { arc: "Chương 1", value: Math.min(100, c.mentions / 50) },
      { arc: "Giữa truyện", value: Math.min(100, c.mentions / 30) },
      { arc: "Mới nhất", value: Math.min(100, c.mentions / 40) },
    ];
  const maxArc = Math.max(...arcs.map((a) => a.value), 1);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl space-y-5 px-6 py-6">
        {/* ─── Header card ─── */}
        <header className="grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-[260px_1fr]">
          <div className="relative bg-panel">
            <div className="aspect-[3/4] w-full overflow-hidden">
              {c.avatar ? (
                <img src={c.avatar} alt={c.name} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary/15 to-accent/10">
                  <span className="font-display text-7xl text-primary/70">{c.name[0]}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-panel p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  <span className="rounded border border-primary/25 bg-primary/8 px-1.5 py-0.5 text-primary/90">
                    Nhân vật
                  </span>
                  <span>ID: ENT-{c.id.toUpperCase().replace(/-/g, "")}</span>
                </div>
                <h1 className="mt-2 flex items-center gap-2 font-display text-4xl font-bold leading-none">
                  {c.name}
                  <Star className="size-4 text-accent/70" />
                </h1>
                <p className="mt-2 text-[13px] leading-relaxed text-foreground/80">{c.intro}</p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <button className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[10.5px] text-muted-foreground hover:border-primary/30 hover:text-foreground">
                  <Compass className="size-3" /> Compare
                </button>
                <Link
                  to="/story/$slug/graph"
                  params={{ slug }}
                  className="flex items-center gap-1 rounded-md border border-primary/30 bg-primary/8 px-2.5 py-1 text-[10.5px] text-primary hover:bg-primary/15"
                >
                  <Network className="size-3" /> Open in Graph
                </Link>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Tag>{c.role}</Tag>
              {c.personality?.slice(0, 3).map((p) => (
                <Tag key={p}>{p}</Tag>
              ))}
              <Tag tone="accent">{c.ai.arc}</Tag>
            </div>

            {/* Stat strip */}
            <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-5">
              <StatCell
                icon={<MessageSquare className="size-3" />}
                label="Mentions"
                value={c.mentions.toLocaleString()}
                trend="+9%"
              />
              <StatCell
                icon={<Users className="size-3" />}
                label="Relations"
                value={String(relations.length)}
                trend="+8%"
              />
              <StatCell
                icon={<BookOpen className="size-3" />}
                label="First app."
                value={`Chương ${c.appearsCh}`}
              />
              <StatCell
                icon={<Crown className="size-3" />}
                label="Cảnh giới"
                value={c.realm}
              />
              <StatCell
                icon={<Shield className="size-3" />}
                label="Status"
                value={
                  c.status === "active" ? "Active" : c.status === "dead" ? "Đã chết" : "Không rõ"
                }
                tone={c.status === "active" ? "primary" : c.status === "dead" ? "destructive" : undefined}
              />
            </div>
          </div>
        </header>

        {/* ─── Body grid ─── */}
        <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
          {/* ░░ LEFT column ░░ */}
          <div className="space-y-5">
            {/* Tổng quan */}
            <Section icon={<BookOpen className="size-3" />} title="Tổng quan">
              <p className="text-[12.5px] leading-relaxed text-foreground/80">
                {c.intro}
                {c.motivation && (
                  <>
                    {" "}
                    <span className="text-foreground/60">— Động cơ: </span>
                    {c.motivation}
                  </>
                )}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Trait
                  icon={<Leaf className="size-3.5 text-primary/70" />}
                  label="Linh căn"
                  value={c.spiritualRoot ?? "Chưa rõ"}
                />
                <Trait
                  icon={<Gem className="size-3.5 text-accent/80" />}
                  label="Bản mệnh pháp bảo"
                  value={c.destinedArtifact ?? c.artifacts[0] ?? "Chưa rõ"}
                />
                <Trait
                  icon={<Sword className="size-3.5 text-primary/70" />}
                  label="Công pháp chính"
                  value={c.mainTechnique ?? c.skills[0] ?? "Chưa rõ"}
                />
                <Trait
                  icon={<Crown className="size-3.5 text-accent/80" />}
                  label="Cảnh giới cuối"
                  value={c.finalRealm ?? c.realm}
                />
              </div>
            </Section>

            {/* Hồ sơ chi tiết */}
            <Section icon={<Activity className="size-3" />} title="Hồ sơ chi tiết">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                {c.gender && <Field label="Giới tính" value={c.gender} />}
                {c.age && <Field label="Tuổi" value={c.age} />}
                {c.birthplace && <Field label="Xuất thân" value={c.birthplace} icon={<MapPin className="size-3" />} />}
                {c.weapon && <Field label="Vũ khí" value={c.weapon} icon={<Sword className="size-3" />} />}
                {c.weakness && <Field label="Điểm yếu" value={c.weakness} icon={<AlertTriangle className="size-3" />} />}
                <Field label="Tầm quan trọng" value={`${c.importance}/10`} icon={<Target className="size-3" />} />
              </dl>

              {c.personality && c.personality.length > 0 && (
                <div className="mt-3">
                  <Label>Tính cách</Label>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {c.personality.map((p) => (
                      <Tag key={p}>{p}</Tag>
                    ))}
                  </div>
                </div>
              )}

              {c.aliases.length > 0 && (
                <div className="mt-3">
                  <Label>Bí danh & Danh xưng</Label>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {c.aliases.map((a) => (
                      <Tag key={a} tone="accent">
                        {a}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}
            </Section>

            {/* Quan hệ nổi bật */}
            <Section icon={<Users className="size-3" />} title="Quan hệ nổi bật">
              <div className="space-y-2">
                {relations.slice(0, 6).map((r, i) => (
                  <Link
                    key={i}
                    to="/story/$slug/characters/$id"
                    params={{ slug, id: r.other.id }}
                    className="group block"
                  >
                    <div className="mb-1 flex items-center gap-2.5">
                      <div className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary ring-1 ring-border">
                        {r.other.avatar ? (
                          <img src={r.other.avatar} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-[10px] font-bold">{r.other.name[0]}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[12.5px] font-semibold group-hover:text-primary">
                            {r.other.name}
                          </div>
                          <div
                            className={`font-mono text-[10.5px] font-bold ${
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
                    <div className="ml-9 h-1 overflow-hidden rounded-full bg-background/60">
                      <div
                        className={`h-full ${r.strength > 0 ? "bg-primary/70" : "bg-destructive/70"}`}
                        style={{ width: `${Math.abs(r.strength) * 100}%` }}
                      />
                    </div>
                  </Link>
                ))}
                {relations.length === 0 && (
                  <p className="text-[11.5px] text-muted-foreground">Chưa có quan hệ ghi nhận.</p>
                )}
              </div>
            </Section>
          </div>

          {/* ░░ RIGHT column ░░ */}
          <div className="space-y-5">
            {/* Dòng sự kiện */}
            <Section
              icon={<ScrollText className="size-3" />}
              title="Dòng sự kiện"
              right={
                <Link
                  to="/story/$slug/read/$chapter"
                  params={{ slug, chapter: String(c.appearsCh) }}
                  className="text-[10px] text-primary hover:underline"
                >
                  Xem timeline đầy đủ →
                </Link>
              }
            >
              <ol className="relative space-y-4 border-l border-border pl-4">
                {c.timeline.map((t, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[21px] top-1 grid size-2.5 place-items-center rounded-full bg-primary/80 ring-4 ring-panel" />
                    <div className="flex items-baseline gap-2">
                      {t.age && <span className="font-mono text-[10px] text-accent/85">{t.age}</span>}
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Chương {t.ch}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[12.5px] font-semibold">{t.title}</div>
                    {t.note && <div className="text-[11px] text-muted-foreground">{t.note}</div>}
                  </li>
                ))}
              </ol>
            </Section>

            {/* Mật độ xuất hiện */}
            <Section icon={<BarChart3 className="size-3" />} title="Mật độ xuất hiện">
              <div className="flex h-32 items-end gap-2">
                {arcs.map((a) => (
                  <div key={a.arc} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-full w-full items-end">
                      <div
                        className="w-full rounded-t-sm bg-gradient-to-t from-primary/40 to-primary/80"
                        style={{ height: `${(a.value / maxArc) * 100}%` }}
                      />
                    </div>
                    <div className="truncate font-mono text-[9.5px] text-muted-foreground">
                      {a.arc}
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Nhận định AI */}
            <Section icon={<Sparkles className="size-3" />} title="Nhận định AI" tone="accent">
              <div className="space-y-2">
                <Insight
                  icon={<Shield className="size-3" />}
                  label="Khả năng sống sót"
                  value={`${Math.round(c.ai.survival * 100)}%`}
                />
                <Insight
                  icon={<Target className="size-3" />}
                  label="Ra quyết định dài hạn"
                  value={`${Math.round((1 - c.ai.threat * 0.4) * 100)}%`}
                  hint="Ưu tiên sống sót & tích lũy tài nguyên."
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
              <p className="mt-3 border-t border-accent/15 pt-2.5 text-[11.5px] italic leading-relaxed text-foreground/85">
                "{c.ai.insight}"
              </p>
            </Section>

            {/* Tông môn */}
            {sects.length > 0 && (
              <Section icon={<Building2 className="size-3" />} title="Tông môn">
                <div className="space-y-1.5">
                  {sects.map((s) => (
                    <Link
                      key={s.id}
                      to="/story/$slug/sects/$id"
                      params={{ slug, id: s.id }}
                      className="group flex items-center justify-between rounded-md border border-border bg-background/30 p-2.5 hover:border-primary/30"
                    >
                      <div>
                        <div className="text-[12.5px] font-semibold group-hover:text-primary">
                          {s.name}
                        </div>
                        <div className="font-mono text-[9.5px] uppercase text-muted-foreground">
                          {s.type} · {s.region}
                        </div>
                      </div>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                          s.alignment === "Chính"
                            ? "border-primary/25 bg-primary/8 text-primary"
                            : s.alignment === "Tà"
                              ? "border-destructive/30 bg-destructive/8 text-destructive"
                              : "border-border text-muted-foreground"
                        }`}
                      >
                        {s.alignment}
                      </span>
                    </Link>
                  ))}
                </div>
              </Section>
            )}

            {/* Công pháp & Pháp bảo */}
            <div className="grid gap-5 sm:grid-cols-2">
              <Section icon={<Sword className="size-3" />} title="Công pháp">
                <ul className="space-y-1">
                  {c.skills.map((s) => (
                    <li
                      key={s}
                      className="rounded-md border border-border bg-background/30 px-2.5 py-1.5 text-[11.5px]"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </Section>
              <Section icon={<Gem className="size-3" />} title="Pháp bảo">
                <ul className="space-y-1">
                  {c.artifacts.length ? (
                    c.artifacts.map((a) => (
                      <li
                        key={a}
                        className="rounded-md border border-accent/20 bg-accent/5 px-2.5 py-1.5 text-[11.5px] text-accent"
                      >
                        {a}
                      </li>
                    ))
                  ) : (
                    <li className="text-[11px] text-muted-foreground">Chưa có.</li>
                  )}
                </ul>
              </Section>
            </div>

            {/* Quotes */}
            {c.quotes && c.quotes.length > 0 && (
              <Section icon={<Quote className="size-3" />} title="Câu thoại tiêu biểu">
                <div className="space-y-2">
                  {c.quotes.map((q, i) => (
                    <blockquote
                      key={i}
                      className="border-l-2 border-accent/40 pl-3 text-[12px] italic leading-relaxed text-foreground/85"
                    >
                      "{q}"
                    </blockquote>
                  ))}
                </div>
              </Section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── pieces ─── */

function Section({
  icon,
  title,
  children,
  right,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  right?: React.ReactNode;
  tone?: "accent";
}) {
  return (
    <section
      className={`rounded-xl border p-4 ${
        tone === "accent"
          ? "border-accent/20 bg-accent/4"
          : "border-border bg-panel/40"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div
          className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] ${
            tone === "accent" ? "text-accent/85" : "text-muted-foreground"
          }`}
        >
          {icon}
          {title}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

function StatCell({
  icon,
  label,
  value,
  trend,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend?: string;
  tone?: "primary" | "destructive";
}) {
  return (
    <div className="bg-panel p-2.5">
      <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
        {icon}
        {label}
      </div>
      <div
        className={`mt-1 truncate font-display text-[14px] font-bold ${
          tone === "primary" ? "text-primary" : tone === "destructive" ? "text-destructive" : ""
        }`}
      >
        {value}
      </div>
      {trend && (
        <div className="mt-0.5 font-mono text-[9px] text-primary/70">
          ▲ {trend}{" "}
          <span className="text-muted-foreground">so với kỳ trước</span>
        </div>
      )}
    </div>
  );
}

function Insight({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-md border border-accent/15 bg-background/30 px-2.5 py-2">
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        {icon}
        <div>
          <div>{label}</div>
          {hint && <div className="text-[10px] text-muted-foreground/70">{hint}</div>}
        </div>
      </div>
      <div className="text-[11.5px] font-bold text-accent/90">{value}</div>
    </div>
  );
}

function Trait({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md border border-border bg-background/30 px-3 py-2">
      <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </div>
      <div className="mt-0.5 text-[12.5px] font-semibold">{value}</div>
    </div>
  );
}

function Field({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="mt-0.5 text-[12px] text-foreground/85">{value}</dd>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
      {children}
    </div>
  );
}

function Tag({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone?: "accent";
}) {
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[10.5px] ${
        tone === "accent"
          ? "border-accent/25 bg-accent/8 text-accent/90"
          : "border-border bg-background/40 text-foreground/80"
      }`}
    >
      {children}
    </span>
  );
}
