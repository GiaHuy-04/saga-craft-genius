import { createFileRoute, Link } from "@tanstack/react-router";
import { getSect, getStory } from "@/data/stories";
import { Building2, Users, MapPin, Shield, Map, Network, Activity } from "lucide-react";

export const Route = createFileRoute("/story/$slug/sects/$id")({
  component: SectPage,
});

function SectPage() {
  const { slug, id } = Route.useParams();
  const story = getStory(slug)!;
  const s = getSect(slug, id);
  if (!s)
    return (
      <div className="grid h-full place-items-center text-muted-foreground">
        Không tìm thấy tông môn.
      </div>
    );

  const members = story.characters.filter((c) => s.members.includes(c.id));
  const alignmentColor =
    s.alignment === "Chính"
      ? "primary"
      : s.alignment === "Tà"
        ? "destructive"
        : "muted-foreground";

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-8 py-8">
        {/* Hero */}
        <header className="overflow-hidden rounded-2xl border border-border bg-panel/60 p-8">
          <div className="flex items-start gap-6">
            <div
              className={`grid size-20 shrink-0 place-items-center rounded-xl ${
                s.alignment === "Chính"
                  ? "bg-primary/15 text-primary ring-2 ring-primary/30"
                  : s.alignment === "Tà"
                    ? "bg-destructive/15 text-destructive ring-2 ring-destructive/30"
                    : "bg-muted text-muted-foreground ring-2 ring-border"
              }`}
            >
              <Building2 className="size-10" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                <span
                  className={`rounded border px-1.5 py-0.5 ${
                    s.alignment === "Chính"
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : s.alignment === "Tà"
                        ? "border-destructive/40 bg-destructive/10 text-destructive"
                        : "border-border"
                  }`}
                >
                  {s.alignment}
                </span>
                {s.type}
              </div>
              <h1 className="mt-2 font-display text-4xl font-bold">{s.name}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/85">
                {s.description}
              </p>

              <div className="mt-5 grid grid-cols-4 gap-px overflow-hidden rounded-lg border border-border bg-border">
                <Stat icon={<MapPin className="size-3" />} label="Lãnh thổ" value={s.region} />
                <Stat icon={<Building2 className="size-3" />} label="Tổng đàn" value={s.hq} />
                <Stat
                  icon={<Activity className="size-3" />}
                  label="Lịch sử"
                  value={s.founded}
                />
                <Stat
                  icon={<Shield className="size-3" />}
                  label="Sức mạnh"
                  value={`${s.power}/10`}
                />
              </div>

              <div className="mt-5 flex gap-2">
                <Link
                  to="/story/$slug/map"
                  params={{ slug }}
                  className="flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-[11px] hover:border-accent/40 hover:text-accent"
                >
                  <Map className="size-3" /> Xem trên bản đồ
                </Link>
                <Link
                  to="/story/$slug/graph"
                  params={{ slug }}
                  className="flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-[11px] hover:border-accent/40 hover:text-accent"
                >
                  <Network className="size-3" /> Mở Graph
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Members */}
        <section className="mt-6 rounded-xl border border-border bg-panel/40 p-6">
          <div className="mb-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            <Users className="size-3" /> Thành viên ({members.length})
          </div>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {members.map((c) => (
              <Link
                key={c.id}
                to="/story/$slug/characters/$id"
                params={{ slug, id: c.id }}
                className="group flex items-center gap-3 rounded-md border border-border bg-background/40 p-3 hover:border-primary/40"
              >
                <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary ring-1 ring-border">
                  {c.avatar ? (
                    <img src={c.avatar} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold">{c.name[0]}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold group-hover:text-primary">{c.name}</div>
                  <div className="font-mono text-[9px] uppercase text-muted-foreground">
                    {c.role}
                  </div>
                  <div className="mt-0.5 text-[10px] text-accent">{c.realm}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({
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
      <div className="mt-1 truncate text-xs font-semibold">{value}</div>
    </div>
  );
}
