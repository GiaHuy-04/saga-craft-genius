import { createFileRoute, Link } from "@tanstack/react-router";
import { Brain, ChevronRight, Sparkles } from "lucide-react";
import { useAdminStories } from "@/stores/adminStore";
import { aiFlows } from "@/data/aiPipeline";

export const Route = createFileRoute("/admin/ai/")({
  component: AdminAIHub,
});

function AdminAIHub() {
  const stories = useAdminStories();
  const running = aiFlows.filter((f) => f.status === "đang chạy");
  const pending = aiFlows.filter((f) => f.approval === "chờ duyệt").length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          AI hub · admin
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold">Trung tâm AI</h1>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          Chọn truyện để mở bảng điều khiển AI: luồng đang chạy, model đang dùng, chương đang
          enrich, phê duyệt, sinh ảnh, dịch chương.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <KPI label="Truyện" value={stories.length} />
        <KPI label="Luồng đang chạy" value={running.length} />
        <KPI label="Chờ duyệt" value={pending} />
      </div>

      <div>
        <h2 className="mb-2 font-display text-sm font-semibold">Chọn truyện để vào AI hub</h2>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {stories.map((s) => {
            const flowsOfStory = aiFlows.filter((f) => f.scope.includes(s.slug));
            const runningCount = flowsOfStory.filter((f) => f.status === "đang chạy").length;
            const cur = flowsOfStory.find((f) => f.status === "đang chạy");
            return (
              <Link
                key={s.slug}
                to="/admin/ai/$slug"
                params={{ slug: s.slug }}
                className="flex items-center gap-3 rounded-lg border border-border bg-panel/60 p-3 transition hover:border-primary/50 hover:bg-panel"
              >
                {s.cover ? (
                  <img src={s.cover} className="size-14 rounded object-cover" />
                ) : (
                  <div className="grid size-14 place-items-center rounded bg-background">
                    <Brain className="size-5 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-[13.5px] font-semibold">{s.title}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">
                    {s.chapters.length} chương · {s.characters.length} nhân vật
                  </div>
                  {cur ? (
                    <div className="mt-1 flex items-center gap-1.5 text-[10.5px]">
                      <span className="inline-block size-1.5 animate-pulse rounded-full bg-primary" />
                      <span className="text-primary">
                        Đang xử lý Ch {cur.currentChapter} · {cur.currentStep}
                      </span>
                      <span className="text-muted-foreground">
                        · enrich tới Ch {cur.enrichedUpTo}
                      </span>
                    </div>
                  ) : runningCount === 0 && flowsOfStory.length > 0 ? (
                    <div className="mt-1 text-[10.5px] text-muted-foreground">
                      {flowsOfStory.length} luồng đã tạo · không chạy
                    </div>
                  ) : (
                    <div className="mt-1 text-[10.5px] text-muted-foreground">
                      Chưa có luồng AI
                    </div>
                  )}
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg border border-accent/30 bg-accent/5 p-4 text-[12px] text-muted-foreground">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
          <Sparkles className="size-3" /> Mẹo
        </div>
        AI hub là per-truyện vì spoiler-scope, evidence, glossary đều gắn với từng truyện. Phần
        ngân sách / model / template mặc định được chia sẻ chung trong cấu hình hệ thống.
      </div>
    </div>
  );
}

function KPI({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-panel/60 p-4">
      <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
    </div>
  );
}
