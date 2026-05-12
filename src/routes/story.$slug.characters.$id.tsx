import { createFileRoute, Link } from "@tanstack/react-router";
import { getCharacter, getStory } from "@/data/stories";
import { Sparkles, Sword, Gem, Network, ScrollText, Activity } from "lucide-react";

export const Route = createFileRoute("/story/$slug/characters/$id")({
  component: CharacterPage,
});

function CharacterPage() {
  const { slug, id } = Route.useParams();
  const story = getStory(slug)!;
  const c = getCharacter(slug, id);
  if (!c) return <div className="p-10 text-muted-foreground">Không tìm thấy nhân vật.</div>;

  const relations = story.relations.filter((r) => r.from === id || r.to === id);

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      {/* Header */}
      <div className="flex gap-7 rounded-2xl border border-border bg-panel/60 p-7">
        <div className="grid size-32 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary ring-2 ring-primary/30">
          {c.avatar ? (
            <img src={c.avatar} alt={c.name} className="h-full w-full object-cover" />
          ) : (
            <span className="font-display text-4xl">{c.name[0]}</span>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            {c.role} · ID {c.id.toUpperCase()}
          </div>
          <h1 className="mt-1 font-display text-4xl font-bold">{c.name}</h1>
          <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-bold text-accent">
            <Activity className="size-3" /> {c.realm}
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-foreground/85">{c.intro}</p>
          <div className="mt-4 flex gap-2">
            <Link
              to="/story/$slug/graph"
              params={{ slug }}
              className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[11px] hover:border-accent/40 hover:text-accent"
            >
              <Network className="size-3" /> Mở Graph
            </Link>
            <Link
              to="/story/$slug/read/$chapter"
              params={{ slug, chapter: String(c.appearsCh) }}
              className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[11px] hover:border-primary/40 hover:text-primary"
            >
              <ScrollText className="size-3" /> Lần đầu xuất hiện · Ch.{c.appearsCh}
            </Link>
          </div>
        </div>
      </div>

      {/* AI insight */}
      <section className="mt-6 rounded-xl border border-accent/20 bg-accent/5 p-6">
        <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
          <Sparkles className="size-3" /> AI dự đoán
        </div>
        <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border">
          <Stat label="Xác suất sống sót" value={`${Math.round(c.ai.survival * 100)}%`} />
          <Stat label="Mức độ đe doạ" value={`${Math.round(c.ai.threat * 100)}%`} />
          <Stat label="Cung bậc" value={c.ai.arc} />
        </div>
        <p className="mt-4 text-sm italic leading-relaxed text-foreground/90">"{c.ai.insight}"</p>
      </section>

      {/* Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Kỹ năng" icon={<Sword className="size-3" />}>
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
        </Card>
        <Card title="Pháp bảo" icon={<Gem className="size-3" />}>
          <ul className="space-y-1.5">
            {c.artifacts.length ? (
              c.artifacts.map((a) => (
                <li
                  key={a}
                  className="rounded-md border border-border bg-background/40 px-3 py-1.5 text-xs"
                >
                  {a}
                </li>
              ))
            ) : (
              <li className="text-xs text-muted-foreground">Chưa có pháp bảo nổi bật.</li>
            )}
          </ul>
        </Card>
        <Card title="Quan hệ" icon={<Network className="size-3" />}>
          <ul className="space-y-1.5">
            {relations.map((r, i) => {
              const otherId = r.from === id ? r.to : r.from;
              const other = story.characters.find((x) => x.id === otherId);
              if (!other) return null;
              return (
                <li key={i}>
                  <Link
                    to="/story/$slug/characters/$id"
                    params={{ slug, id: other.id }}
                    className="flex items-center justify-between rounded-md border border-border bg-background/40 px-3 py-1.5 text-xs hover:border-primary/40"
                  >
                    <span>{other.name}</span>
                    <span className="font-mono text-[9px] uppercase text-muted-foreground">
                      {r.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* Timeline */}
      <section className="mt-6 rounded-xl border border-border bg-panel/40 p-6">
        <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          <ScrollText className="size-3" /> Dòng thời gian
        </div>
        <ol className="relative space-y-5 border-l border-border pl-5">
          {c.timeline.map((t) => (
            <li key={t.ch} className="relative">
              <span className="absolute -left-[26px] top-1 grid size-3 place-items-center rounded-full bg-primary ring-4 ring-background" />
              <div className="font-mono text-[10px] text-muted-foreground">Chương {t.ch}</div>
              <div className="text-sm font-semibold">{t.title}</div>
              {t.note && <div className="text-xs text-muted-foreground">{t.note}</div>}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-panel/40 p-5">
      <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
        {icon}
        {title}
      </div>
      {children}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-panel p-4">
      <div className="mb-1 text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-display text-lg font-bold text-foreground">{value}</div>
    </div>
  );
}
