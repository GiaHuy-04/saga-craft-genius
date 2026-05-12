import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { getStory, type Relation } from "@/data/stories";
import { useMemo, useState } from "react";
import { Network, Filter } from "lucide-react";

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
  const [hover, setHover] = useState<string | null>(null);
  const [filter, setFilter] = useState<Relation["kind"] | "all">("all");

  // Static circular layout
  const nodes = useMemo(() => {
    const cx = 400,
      cy = 280,
      r = 200;
    return story.characters.map((c, i) => {
      const a = (i / story.characters.length) * Math.PI * 2 - Math.PI / 2;
      return { ...c, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
  }, [story]);

  const edges = story.relations.filter((r) => filter === "all" || r.kind === filter);

  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            <Network className="size-3" /> Pathfinder Graph
          </div>
          <h1 className="font-display text-3xl font-bold">Đồ thị quan hệ</h1>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-border bg-panel p-1">
          <Filter className="ml-2 size-3 text-muted-foreground" />
          {(["all", "master", "ally", "enemy", "rival", "lover", "fellow"] as const).map((k) => (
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
        <div className="relative overflow-hidden rounded-xl border border-border bg-[radial-gradient(ellipse_at_center,oklch(0.82_0.14_200/0.08),transparent_70%)] bg-panel/30">
          <svg viewBox="0 0 800 560" className="h-[560px] w-full">
            {/* Edges */}
            {edges.map((e, i) => {
              const a = nodes.find((n) => n.id === e.from);
              const b = nodes.find((n) => n.id === e.to);
              if (!a || !b) return null;
              const active = hover === a.id || hover === b.id;
              return (
                <g key={i}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={KIND_COLORS[e.kind]}
                    strokeWidth={active ? 2.5 : 1.2}
                    strokeOpacity={active ? 0.9 : 0.4}
                  />
                  {active && (
                    <text
                      x={(a.x + b.x) / 2}
                      y={(a.y + b.y) / 2 - 4}
                      textAnchor="middle"
                      className="fill-foreground"
                      style={{ fontSize: 10, fontFamily: "monospace" }}
                    >
                      {e.label}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Nodes */}
            {nodes.map((n) => {
              const active = hover === n.id;
              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x},${n.y})`}
                  onMouseEnter={() => setHover(n.id)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() =>
                    navigate({
                      to: "/story/$slug/characters/$id",
                      params: { slug, id: n.id },
                    })
                  }
                  className="cursor-pointer"
                >
                  <circle
                    r={active ? 28 : 22}
                    fill="oklch(0.18 0.02 250)"
                    stroke={n.id === "han-lap" ? "oklch(0.82 0.14 200)" : "oklch(1 0 0 / 0.2)"}
                    strokeWidth={n.id === "han-lap" ? 2.5 : 1.5}
                  />
                  <text
                    textAnchor="middle"
                    y={4}
                    className="fill-foreground"
                    style={{ fontSize: 10, fontFamily: "Inter", fontWeight: 600 }}
                  >
                    {n.name.split(" ").pop()}
                  </text>
                  <text
                    textAnchor="middle"
                    y={42}
                    className="fill-muted-foreground"
                    style={{ fontSize: 8, fontFamily: "monospace" }}
                  >
                    {n.realm}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-border bg-panel/40 p-5">
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Chú giải
            </div>
            <div className="space-y-1.5">
              {Object.entries(KIND_COLORS).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span
                    className="block h-0.5 w-6 rounded"
                    style={{ background: v as string }}
                  />
                  <span className="capitalize text-muted-foreground">{k}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-panel/40 p-5">
            <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              Nhân vật ({story.characters.length})
            </div>
            <div className="space-y-1">
              {story.characters.map((c) => (
                <Link
                  key={c.id}
                  to="/story/$slug/characters/$id"
                  params={{ slug, id: c.id }}
                  onMouseEnter={() => setHover(c.id)}
                  onMouseLeave={() => setHover(null)}
                  className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs hover:bg-white/5"
                >
                  <span>{c.name}</span>
                  <span className="font-mono text-[9px] text-muted-foreground">{c.realm}</span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
