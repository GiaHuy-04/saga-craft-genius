import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  AlertCircle,
  Brain,
  ChevronRight,
  Coins,
  Pause,
  Sparkles,
  Workflow,
} from "lucide-react";
import { useAdminStories } from "@/stores/adminStore";
import { aiFlows, budget, getFlowBucket, type AIFlow } from "@/data/aiPipeline";

export const Route = createFileRoute("/admin/ai/")({
  component: AdminAIHub,
});

function AdminAIHub() {
  const stories = useAdminStories();
  const running = aiFlows.filter((f) => f.status === "đang chạy");
  const waiting = aiFlows.filter((f) => getFlowBucket(f) === "awaiting_approval");
  const failed = aiFlows.filter((f) => f.status === "thất bại");

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            AI hub · admin · giám sát đa truyện
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold">Trung tâm AI</h1>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Theo dõi mọi luồng enrichment đang chạy trên các truyện. Bấm vào truyện để vào bảng
            điều khiển — cấu hình quy trình, chọn model, khởi chạy.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/admin/ai/monitor"
            className="rounded-lg border border-border bg-panel/60 px-3 py-2 text-[12px] font-medium hover:bg-panel"
          >
            <Activity className="mr-1 inline size-3.5" />
            Bảng giám sát đa luồng
          </Link>
          <Link
            to="/admin/ai/new"
            className="rounded-lg bg-primary px-3 py-2 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Sparkles className="mr-1 inline size-3.5" />
            + Tạo luồng AI mới
          </Link>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-4 gap-3">
        <KPI icon={Workflow} label="Đang chạy" value={running.length} tone="primary" />
        <KPI icon={AlertCircle} label="Chờ admin duyệt sinh ảnh" value={waiting.length} tone="warn" hint="chỉ flow image_*" />
        <KPI icon={Pause} label="Thất bại / cần xem" value={failed.length} tone="destructive" />
        <KPI
          icon={Coins}
          label="Chi phí tháng"
          value={`$${budget.spentUsd.toFixed(2)}`}
          hint={`dự báo $${budget.forecastUsd}`}
        />
      </div>

      {/* Luồng đang chạy live */}
      {running.length > 0 && (
        <section>
          <SectionTitle title="Luồng đang chạy" desc="Cập nhật trực tiếp · bấm để mở chi tiết." />
          <div className="space-y-2">
            {running.map((f) => {
              const story = stories.find((s) => f.scope.includes(s.slug));
              return <RunningFlowRow key={f.id} flow={f} storySlug={story?.slug ?? ""} storyTitle={story?.title} />;
            })}
          </div>
        </section>
      )}

      {/* Tất cả truyện */}
      <section>
        <SectionTitle
          title="Tất cả truyện"
          desc="Bấm một truyện để mở bảng điều khiển enrichment."
        />
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {stories.map((s) => {
            const flowsOfStory = aiFlows.filter((f) => f.scope.includes(s.slug));
            const cur = flowsOfStory.find((f) => f.status === "đang chạy");
            const waitingCount = flowsOfStory.filter(
              (f) => getFlowBucket(f) === "awaiting_approval",
            ).length;
            return (
              <Link
                key={s.slug}
                to="/admin/ai/$slug"
                params={{ slug: s.slug }}
                className="flex items-center gap-3 rounded-lg border border-border bg-panel/60 p-3 transition hover:border-primary/50 hover:bg-panel"
              >
                {s.cover ? (
                  <img src={s.cover} className="size-16 rounded object-cover" />
                ) : (
                  <div className="grid size-16 place-items-center rounded bg-background">
                    <Brain className="size-5 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-[13.5px] font-semibold">{s.title}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">
                    {s.totalChapters.toLocaleString()} chương · {s.characters.length} nhân vật
                  </div>
                  {cur ? (
                    <div className="mt-1.5">
                      <div className="flex items-center gap-1.5 text-[10.5px]">
                        <span className="inline-block size-1.5 animate-pulse rounded-full bg-primary" />
                        <span className="text-primary">
                          Ch {cur.currentChapter} · {cur.currentTemplate ?? cur.currentStep}
                        </span>
                        <span className="text-muted-foreground">
                          · enrich tới Ch {cur.enrichedUpTo}/{cur.chapterRange?.to}
                        </span>
                      </div>
                      <MiniBar
                        done={cur.chaptersDone}
                        total={cur.chaptersTotal}
                        tone="primary"
                      />
                    </div>
                  ) : flowsOfStory.length === 0 ? (
                    <div className="mt-1 text-[10.5px] text-muted-foreground">Chưa có luồng AI</div>
                  ) : (
                    <div className="mt-1 text-[10.5px] text-muted-foreground">
                      {flowsOfStory.length} luồng · {waitingCount ? `${waitingCount} chờ duyệt · ` : ""}
                      không có luồng chạy
                    </div>
                  )}
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Link>
            );
          })}
        </div>
      </section>

      <div className="rounded-lg border border-accent/30 bg-accent/5 p-4 text-[12px] text-muted-foreground">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
          <Sparkles className="size-3" /> Vì sao AI hub gắn với truyện?
        </div>
        Spoiler-scope, evidence, glossary, canonical entity đều gắn với từng truyện — mỗi truyện
        phải có riêng 1 luồng chính để tránh ghi đè dữ liệu nhân vật/quan hệ. Trang này dùng để
        giám sát chéo và mở nhanh bảng điều khiển của một truyện.
      </div>
    </div>
  );
}

/* ────── helpers ────── */

function RunningFlowRow({
  flow,
  storySlug,
  storyTitle,
}: {
  flow: AIFlow;
  storySlug: string;
  storyTitle?: string;
}) {
  return (
    <Link
      to="/admin/ai/$slug"
      params={{ slug: storySlug }}
      className="block rounded-lg border border-primary/30 bg-primary/5 p-3 transition hover:border-primary/60"
    >
      <div className="flex items-start gap-3">
        <span className="mt-1 inline-block size-2 shrink-0 animate-pulse rounded-full bg-primary" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-display text-[13px] font-semibold">{flow.name}</span>
            <span className="font-mono text-[10px] text-muted-foreground">· {storyTitle}</span>
          </div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            Ch {flow.currentChapter} / range {flow.chapterRange?.from}–{flow.chapterRange?.to}
            {" · "}template <b>{flow.currentTemplate}</b>
            {" · "}model <b>{(flow.currentModel ?? "").split("/").pop()}</b>
            {flow.throughputPerMin ? ` · ${flow.throughputPerMin}/phút` : ""}
            {flow.etaSec ? ` · ETA ${Math.round(flow.etaSec / 60)}m` : ""}
          </div>
          <MiniBar done={flow.chaptersDone} total={flow.chaptersTotal} tone="primary" />
        </div>
        <div className="text-right font-mono text-[10px] text-muted-foreground">
          ${flow.spentUsd.toFixed(2)} / ${flow.budgetUsd.toFixed(2)}
        </div>
      </div>
    </Link>
  );
}

function MiniBar({ done, total, tone }: { done: number; total: number; tone: "primary" | "warn" }) {
  const pct = total ? Math.min(100, (done / total) * 100) : 0;
  return (
    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background">
      <div
        className={`h-full transition-all ${tone === "primary" ? "bg-primary" : "bg-warning"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function KPI({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  hint?: string;
  tone?: "default" | "primary" | "warn" | "destructive";
}) {
  const toneCls = {
    default: "text-foreground",
    primary: "text-primary",
    warn: "text-warning",
    destructive: "text-destructive",
  }[tone];
  return (
    <div className="rounded-lg border border-border bg-panel/60 p-4">
      <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3" />
        {label}
      </div>
      <div className={`mt-1 font-display text-2xl font-semibold ${toneCls}`}>{value}</div>
      {hint && <div className="mt-0.5 text-[10.5px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function SectionTitle({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="mb-2">
      <h2 className="font-display text-sm font-semibold">{title}</h2>
      <div className="text-[10.5px] text-muted-foreground">{desc}</div>
    </div>
  );
}
