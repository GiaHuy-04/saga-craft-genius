import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getStory, type Relation } from "@/data/stories";
import { useMemo, useState } from "react";
import { Network, Filter, Users } from "lucide-react";

export const Route = createFileRoute("/story/$slug/graph")({
  component: GraphPage,
});

const KIND_COLORS: Record<Relation["kind"], string> = {
  master: "oklch(0.82 0.14 75)",
  ally: "oklch(0.75 0.15 160)",
  enemy: "oklch(0.65 0.22 25)",
  rival: "oklch(0.78 0.15 40)",
  lover: "oklch(0.78 0.18 350)",
  fellow: "oklch(0.65 0.05 250)",
};

function GraphPage() {
  const { slug } = Route.useParams();
  const story = getStory(slug)!;
  const navigate = useNavigate();
  const [focus, setFocus] = useState<string>("han-lap");
  const [hover, setHover] = useState<string | null>(null);
  const [filter, setFilter] = useState<Relation["kind"] | "all">("all");

  const center = story.characters.find((c) => c.id === focus)!;
  const connections = story.relations
    .filter((r) => (r.from === focus || r.to === focus) && (filter === "all" || r.kind === filter))
    .map((r) => {
      const otherId = r.from === focus ? r.to : r.from;
      return { rel: r, other: story.characters.find((c) => c.id === otherId)! };
    });

  // Radial layout around center
  const nodes = useMemo(() => {
    const cx = 400,
      cy = 280,
      r = 200;
    return connections.map((conn, i) => {
      const a = (i / Math.max(connections.length, 1)) * Math.PI * 2 - Math.PI / 2;
      return { ...conn, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
  }, [connections]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              <Network className="size-3" /> Pathfinder Graph · ego-network
            </div>
            <h1 className="font-display text-3xl font-bold">Quan hệ quanh {center.name}</h1>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-border bg-panel p-1">
            <Filter className="ml-2 size-3 text-muted-foreground" />
            {(["all", "master", "ally", "enemy", "rival", "lover"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition-colors ${
                  filter === k
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {k === "all" ? "Tất cả" : k}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div className="relative overflow-hidden rounded-xl border border-border bg-[radial-gradient(ellipse_at_center,oklch(0.82_0.14_200/0.1),transparent_70%)] bg-panel/30">
            <svg viewBox="0 0 800 560" className="h-[560px] w-full">
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="oklch(1 0 0 / 0.04)" />
                </pattern>
                <clipPath id="centerClip">
                  <circle cx="400" cy="280" r="38" />
                </clipPath>
                {nodes.map((n) => (
                  <clipPath key={n.other.id} id={`clip-${n.other.id}`}>
                    <circle cx={n.x} cy={n.y} r="22" />
                  </clipPath>
                ))}
              </defs>
              <rect width="800" height="560" fill="url(#grid)" />

              {/* Edges from center */}
              {nodes.map((n) => {
                const active = hover === n.other.id;
                const color = KIND_COLORS[n.rel.kind];
                return (
                  <g key={n.other.id}>
                    <line
                      x1={400}
                      y1={280}
                      x2={n.x}
                      y2={n.y}
                      stroke={color}
                      strokeWidth={active ? 2.5 : 1.5}
                      strokeOpacity={active ? 0.95 : 0.5}
                      strokeDasharray={n.rel.strength < 0 ? "4 4" : "0"}
                    />
                    <text
                      x={(400 + n.x) / 2}
                      y={(280 + n.y) / 2 - 4}
                      textAnchor="middle"
                      className="fill-muted-foreground"
                      style={{ fontSize: 9, fontFamily: "monospace" }}
                    >
                      {n.rel.label}
                    </text>
                  </g>
                );
              })}

              {/* Center node */}
              <g>
                <circle cx="400" cy="280" r="44" fill="oklch(0.13 0.015 250)" stroke="oklch(0.82 0.14 200)" strokeWidth="2.5" />
                {center.avatar ? (
                  <image
                    href={center.avatar}
                    x="362"
                    y="242"
                    width="76"
                    height="76"
                    clipPath="url(#centerClip)"
                    preserveAspectRatio="xMidYMid slice"
                  />
                ) : (
                  <text textAnchor="middle" x="400" y="288" className="fill-primary" style={{ fontSize: 24, fontWeight: 700 }}>
                    {center.name[0]}
                  </text>
                )}
                <text
                  textAnchor="middle"
                  x="400"
                  y="345"
                  className="fill-foreground"
                  style={{ fontSize: 13, fontFamily: "Inter", fontWeight: 700 }}
                >
                  {center.name}
                </text>
              </g>

              {/* Outer nodes */}
              {nodes.map((n) => {
                const active = hover === n.other.id;
                return (
                  <g
                    key={n.other.id}
                    onMouseEnter={() => setHover(n.other.id)}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => setFocus(n.other.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r={active ? 28 : 24}
                      fill="oklch(0.18 0.02 250)"
                      stroke={KIND_COLORS[n.rel.kind]}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    {n.other.avatar ? (
                      <image
                        href={n.other.avatar}
                        x={n.x - 22}
                        y={n.y - 22}
                        width="44"
                        height="44"
                        clipPath={`url(#clip-${n.other.id})`}
                        preserveAspectRatio="xMidYMid slice"
                      />
                    ) : (
                      <text textAnchor="middle" x={n.x} y={n.y + 4} className="fill-foreground" style={{ fontSize: 12, fontWeight: 600 }}>
                        {n.other.name[0]}
                      </text>
                    )}
                    <text
                      textAnchor="middle"
                      x={n.x}
                      y={n.y + 42}
                      className="fill-foreground"
                      style={{ fontSize: 10, fontFamily: "Inter", fontWeight: 500 }}
                    >
                      {n.other.name}
                    </text>
                    <text
                      textAnchor="middle"
                      x={n.x}
                      y={n.y + 54}
                      className="fill-muted-foreground"
                      style={{ fontSize: 8, fontFamily: "monospace" }}
                    >
                      {n.other.realm}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Open profile button */}
            <button
              onClick={() =>
                navigate({
                  to: "/story/$slug/characters/$id",
                  params: { slug, id: center.id },
                })
              }
              className="absolute bottom-4 right-4 rounded-md bg-primary px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground hover:brightness-110"
            >
              Mở hồ sơ {center.name} →
            </button>
          </div>

          <aside className="space-y-4">
            <div className="rounded-xl border border-border bg-panel/40 p-5">
              <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                <Users className="size-3" /> Đặt làm trung tâm
              </div>
              <div className="space-y-1">
                {story.characters.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setFocus(c.id)}
                    className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-xs transition-colors ${
                      focus === c.id
                        ? "bg-primary/15 text-primary"
                        : "hover:bg-white/5 text-foreground"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="font-mono text-[9px] text-muted-foreground">{c.realm}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-panel/40 p-5">
              <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Chú giải
              </div>
              <div className="space-y-1.5">
                {Object.entries(KIND_COLORS).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2 text-xs">
                    <span className="block h-0.5 w-6 rounded" style={{ background: v as string }} />
                    <span className="capitalize text-muted-foreground">{k}</span>
                  </div>
                ))}
                <div className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground">
                  <span className="block h-0.5 w-6 rounded border-t border-dashed border-destructive" />
                  Đường nét đứt = quan hệ tiêu cực
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
