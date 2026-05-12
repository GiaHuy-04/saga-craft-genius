import { createFileRoute, Link } from "@tanstack/react-router";
import { getStory } from "@/data/stories";
import { Building2, Users, MapPin, Shield } from "lucide-react";

export const Route = createFileRoute("/story/$slug/sects/")({
  component: SectIndex,
});

function SectIndex() {
  const { slug } = Route.useParams();
  const story = getStory(slug)!;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-6xl px-8 py-8">
        <header className="mb-6">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            <Building2 className="size-3" /> Tông môn & Thế lực
          </div>
          <h1 className="font-display text-3xl font-bold">{story.sects.length} tông môn</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Các tông môn, gia tộc và tổ chức xuất hiện trong truyện.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {story.sects.map((s) => (
            <Link
              key={s.id}
              to="/story/$slug/sects/$id"
              params={{ slug, id: s.id }}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-panel/40 p-5 transition-all hover:border-primary/40 hover:bg-panel"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`grid size-12 place-items-center rounded-lg ${
                      s.alignment === "Chính"
                        ? "bg-primary/15 text-primary"
                        : s.alignment === "Tà"
                          ? "bg-destructive/15 text-destructive"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <Building2 className="size-5" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-bold group-hover:text-primary">
                      {s.name}
                    </div>
                    <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                      {s.type}
                    </div>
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
              </div>
              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {s.description}
              </p>
              <div className="mt-auto flex items-center gap-4 border-t border-border pt-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="size-3" /> {s.region}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="size-3" /> {s.members.length} thành viên
                </span>
                <span className="flex items-center gap-1">
                  <Shield className="size-3" /> Lực {s.power}/10
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
