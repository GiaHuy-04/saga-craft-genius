import { createFileRoute, Link } from "@tanstack/react-router";
import { getStory } from "@/data/stories";
import { Search, Users, Activity } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/story/$slug/characters/")({
  component: CharacterIndex,
});

function CharacterIndex() {
  const { slug } = Route.useParams();
  const story = getStory(slug)!;
  const [q, setQ] = useState("");
  const [role, setRole] = useState<string>("Tất cả");
  const roles = ["Tất cả", ...Array.from(new Set(story.characters.map((c) => c.role)))];
  const filtered = story.characters.filter(
    (c) =>
      (role === "Tất cả" || c.role === role) &&
      c.name.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-8 py-8">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              <Users className="size-3" /> Hệ thống nhân vật · {story.characters.length}
            </div>
            <h1 className="font-display text-3xl font-bold">Nhân vật</h1>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-panel/60 px-4 py-2">
            <Search className="size-3.5 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm nhân vật..."
              className="w-48 bg-transparent text-xs outline-none placeholder:text-muted-foreground"
            />
          </div>
        </header>

        <div className="mb-5 flex flex-wrap gap-1.5">
          {roles.map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-full border px-3 py-1 text-[11px] transition-all ${
                role === r
                  ? "border-primary/40 bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <Link
              key={c.id}
              to="/story/$slug/characters/$id"
              params={{ slug, id: c.id }}
              className="group flex gap-4 rounded-xl border border-border bg-panel/40 p-4 transition-all hover:border-primary/40 hover:bg-panel"
            >
              <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-primary ring-2 ring-border group-hover:ring-primary/40">
                {c.avatar ? (
                  <img src={c.avatar} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-display text-xl">{c.name[0]}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <div className="font-display text-base font-bold group-hover:text-primary">
                    {c.name}
                  </div>
                  <span
                    className={`size-1.5 rounded-full ${
                      c.status === "active"
                        ? "bg-primary"
                        : c.status === "dead"
                          ? "bg-destructive"
                          : "bg-muted"
                    }`}
                  />
                </div>
                <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  {c.role}
                </div>
                <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-[10px] text-accent">
                  <Activity className="size-2.5" /> {c.realm}
                </div>
                <div className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                  {c.intro}
                </div>
                <div className="mt-2 flex items-center gap-3 text-[9px] text-muted-foreground">
                  <span>{c.mentions.toLocaleString()} mentions</span>
                  <span>·</span>
                  <span>Imp. {c.importance}/10</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
