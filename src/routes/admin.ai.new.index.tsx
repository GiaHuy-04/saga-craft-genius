import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Search, Sparkles } from "lucide-react";
import { useAdminStories } from "@/stores/adminStore";
import { aiFlows, getFlowBucket } from "@/data/aiPipeline";

export const Route = createFileRoute("/admin/ai/new/")({
  component: PickStoryStep,
});

function PickStoryStep() {
  const stories = useAdminStories();
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const k = q.trim().toLowerCase();
    if (!k) return stories;
    return stories.filter(
      (s) => s.title.toLowerCase().includes(k) || s.slug.includes(k),
    );
  }, [stories, q]);

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-6 py-6">
      <Stepper current={1} />

      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Tạo luồng AI mới · bước 1/2
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold">Chọn truyện để chạy enrichment</h1>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          Mỗi luồng AI gắn với 1 truyện (vì spoiler-scope, glossary, canonical entity đều riêng).
          Chọn 1 truyện, sang bước 2 để cấu hình range chương, preset template và model.
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm truyện theo tên hoặc slug…"
          className="w-full rounded-lg border border-border bg-panel/40 py-2 pl-9 pr-3 text-[13px] outline-none focus:border-primary/60"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        {list.map((s) => {
          const flowsOfStory = aiFlows.filter((f) => f.scope.includes(s.slug));
          const running = flowsOfStory.find((f) => getFlowBucket(f) === "running");
          return (
            <Link
              key={s.slug}
              to="/admin/ai/new/$slug"
              params={{ slug: s.slug }}
              className="group flex items-center gap-3 rounded-lg border border-border bg-panel/60 p-3 transition hover:border-primary/60 hover:bg-panel"
            >
              {s.cover ? (
                <img src={s.cover} className="size-16 rounded object-cover" />
              ) : (
                <div className="grid size-16 place-items-center rounded bg-background">
                  <BookOpen className="size-5 text-muted-foreground" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-[13.5px] font-semibold">{s.title}</div>
                <div className="font-mono text-[10px] text-muted-foreground">
                  {s.totalChapters.toLocaleString()} chương · {s.characters.length} nhân vật
                </div>
                <div className="mt-0.5 text-[10.5px] text-muted-foreground">
                  {flowsOfStory.length === 0 ? (
                    <span>Chưa có luồng nào</span>
                  ) : (
                    <span>
                      {flowsOfStory.length} luồng đã có
                      {running ? (
                        <span className="text-primary"> · 1 đang chạy (Ch {running.currentChapter})</span>
                      ) : null}
                    </span>
                  )}
                </div>
              </div>
              <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary" />
            </Link>
          );
        })}
        {list.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Không tìm thấy truyện khớp "{q}".
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <Link
          to="/admin/ai"
          className="text-[12px] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1 inline size-3.5" /> Quay lại Hub
        </Link>
        <div className="text-[11px] text-muted-foreground">
          <Sparkles className="mr-1 inline size-3" />
          Bước tiếp theo: cấu hình range + preset + model
        </div>
      </div>
    </div>
  );
}

export function Stepper({ current }: { current: 1 | 2 | 3 }) {
  const steps = [
    { n: 1, label: "Chọn truyện" },
    { n: 2, label: "Cấu hình luồng" },
    { n: 3, label: "Theo dõi tiến độ" },
  ];
  return (
    <div className="flex items-center gap-2">
      {steps.map((s, i) => {
        const active = s.n === current;
        const done = s.n < current;
        return (
          <div key={s.n} className="flex items-center gap-2">
            <div
              className={`flex size-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                active
                  ? "bg-primary text-primary-foreground"
                  : done
                  ? "bg-success/20 text-success"
                  : "bg-panel text-muted-foreground"
              }`}
            >
              {s.n}
            </div>
            <span
              className={`text-[11.5px] ${
                active ? "font-semibold text-foreground" : done ? "text-success" : "text-muted-foreground"
              }`}
            >
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <div className={`h-px w-8 ${done ? "bg-success/40" : "bg-border"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
