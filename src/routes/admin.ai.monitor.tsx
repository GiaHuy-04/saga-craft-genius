import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowLeft, ChevronRight, Coins, Cpu, Image as ImageIcon,
  Pause, PlayCircle, RefreshCw, ShieldCheck, Sparkles, Workflow, XCircle, Zap,
} from "lucide-react";
import {
  aiFlows, budget, getFlowBucket, getApprovalReason, type AIFlow, type FlowBucket,
} from "@/data/aiPipeline";
import { useAdminStories } from "@/stores/adminStore";

export const Route = createFileRoute("/admin/ai/monitor")({
  component: MultiFlowMonitor,
});

type Filter = "all" | FlowBucket;

const FILTERS: { key: Filter; label: string; tone: string }[] = [
  { key: "all", label: "Tất cả", tone: "text-foreground" },
  { key: "running", label: "Đang chạy", tone: "text-primary" },
  { key: "awaiting_approval", label: "Chờ duyệt sinh ảnh", tone: "text-warning" },
  { key: "paused", label: "Tạm dừng", tone: "text-muted-foreground" },
  { key: "failed", label: "Thất bại", tone: "text-destructive" },
  { key: "done", label: "Hoàn tất", tone: "text-success" },
];

function MultiFlowMonitor() {
  const stories = useAdminStories();
  const [filter, setFilter] = useState<Filter>("all");
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");

  const flows = useMemo(() => {
    if (filter === "all") return aiFlows;
    return aiFlows.filter((f) => getFlowBucket(f) === filter);
  }, [filter]);

  const stats = useMemo(() => {
    const by = (b: FlowBucket) => aiFlows.filter((f) => getFlowBucket(f) === b).length;
    return {
      running: by("running"),
      awaiting: by("awaiting_approval"),
      paused: by("paused"),
      failed: by("failed"),
      done: by("done"),
      totalSpent: aiFlows.reduce((s, f) => s + f.spentUsd, 0),
      totalBudget: aiFlows.reduce((s, f) => s + f.budgetUsd, 0),
      avgThroughput:
        aiFlows.filter((f) => f.throughputPerMin).reduce((s, f) => s + (f.throughputPerMin ?? 0), 0) /
        Math.max(1, aiFlows.filter((f) => f.throughputPerMin).length),
    };
  }, []);

  return (
    <div className="mx-auto max-w-[1400px] space-y-5 px-6 py-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            <Link to="/admin/ai" className="hover:text-foreground">
              <ArrowLeft className="inline size-3" /> Hub
            </Link>
            <span>·</span>
            <span>báo cáo · giám sát đa luồng</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold">Bảng giám sát đa luồng AI</h1>
          <p className="mt-1 max-w-2xl text-[12.5px] text-muted-foreground">
            Xem mọi flow trên toàn bộ truyện trong 1 lưới. Mỗi thẻ là 1 flow — kiểm tra
            tiến độ, model đang chạy, throughput, ETA, ngân sách. Bấm thẻ để mở Console
            điều khiển của truyện.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => location.reload()}
            className="rounded-lg border border-border bg-panel/60 px-3 py-2 text-[12px] hover:bg-panel"
          >
            <RefreshCw className="mr-1 inline size-3.5" /> Làm mới
          </button>
          <Link
            to="/admin/ai/new"
            className="rounded-lg bg-primary px-3 py-2 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Sparkles className="mr-1 inline size-3.5" />
            + Tạo luồng AI mới
          </Link>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
        <Stat icon={Workflow} label="Tổng flow" value={aiFlows.length} />
        <Stat icon={Activity} label="Đang chạy" value={stats.running} tone="primary" />
        <Stat icon={ImageIcon} label="Chờ duyệt ảnh" value={stats.awaiting} tone="warn"
              hint="image_* only" />
        <Stat icon={XCircle} label="Thất bại" value={stats.failed} tone="destructive" />
        <Stat icon={Zap} label="Throughput TB" value={`${stats.avgThroughput.toFixed(1)}/min`} />
        <Stat icon={Coins} label="Chi/Ngân sách"
              value={`$${stats.totalSpent.toFixed(2)}`}
              hint={`/$${stats.totalBudget.toFixed(2)} · tháng $${budget.spentUsd}/$${budget.monthlyUsd}`} />
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-panel/40 p-2">
        {FILTERS.map((f) => {
          const count =
            f.key === "all" ? aiFlows.length : aiFlows.filter((x) => getFlowBucket(x) === f.key).length;
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded px-2.5 py-1 text-[11.5px] font-medium transition ${
                active ? "bg-primary text-primary-foreground" : `bg-background/60 ${f.tone} hover:bg-background`
              }`}
            >
              {f.label} <span className="ml-1 opacity-60">({count})</span>
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground">
          Mật độ:
          <button
            onClick={() => setDensity("comfortable")}
            className={`rounded px-2 py-0.5 ${density === "comfortable" ? "bg-primary/15 text-primary" : "hover:bg-background"}`}
          >Rộng</button>
          <button
            onClick={() => setDensity("compact")}
            className={`rounded px-2 py-0.5 ${density === "compact" ? "bg-primary/15 text-primary" : "hover:bg-background"}`}
          >Gọn</button>
        </div>
      </div>

      {/* Flow grid */}
      {flows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          Không có flow nào khớp bộ lọc.
        </div>
      ) : (
        <div
          className={`grid gap-3 ${
            density === "comfortable"
              ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
              : "grid-cols-1 md:grid-cols-2 xl:grid-cols-4"
          }`}
        >
          {flows.map((f) => {
            const story = stories.find((s) => f.scope.includes(s.slug));
            return (
              <FlowCard key={f.id} flow={f} storySlug={story?.slug} storyTitle={story?.title} compact={density === "compact"} />
            );
          })}
        </div>
      )}

      {/* Legend note */}
      <div className="rounded-lg border border-accent/30 bg-accent/5 p-3 text-[11.5px] text-muted-foreground">
        <b className="text-foreground">Lưu ý ngữ nghĩa:</b> "Chờ duyệt" trên trang này CHỈ áp dụng cho
        flow sinh ảnh (image_portrait, image_scene). Flow trích xuất thông tin không cần admin duyệt
        trước — nếu AI không đủ tự tin về 1 item, item đó rơi vào "Hàng chờ duyệt · kết quả" trong
        Console của truyện, không chặn cả flow.
      </div>
    </div>
  );
}

/* ─── Flow card ─── */

function FlowCard({
  flow, storySlug, storyTitle, compact,
}: {
  flow: AIFlow; storySlug?: string; storyTitle?: string; compact: boolean;
}) {
  const bucket = getFlowBucket(flow);
  const approval = bucket === "awaiting_approval" ? getApprovalReason(flow) : null;
  const pct = flow.chaptersTotal ? Math.min(100, (flow.chaptersDone / flow.chaptersTotal) * 100) : 0;
  const spentPct = flow.budgetUsd ? Math.min(100, (flow.spentUsd / flow.budgetUsd) * 100) : 0;

  const tone =
    bucket === "running" ? "border-primary/40 bg-primary/[0.04]" :
    bucket === "awaiting_approval" ? "border-warning/50 bg-warning/[0.05]" :
    bucket === "failed" ? "border-destructive/50 bg-destructive/[0.05]" :
    bucket === "paused" ? "border-border bg-panel/40" :
    bucket === "done" ? "border-success/30 bg-success/[0.04]" :
    "border-border bg-panel/40";

  const StatusIcon =
    bucket === "running" ? Activity :
    bucket === "awaiting_approval" ? ShieldCheck :
    bucket === "failed" ? XCircle :
    bucket === "paused" ? Pause :
    bucket === "done" ? PlayCircle : Workflow;

  const cardClass = `group block rounded-xl border p-3 transition hover:shadow-md ${tone}`;
  const inner = (
    <>
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <StatusIcon className={`size-3.5 ${bucket === "running" ? "animate-pulse text-primary" : "text-muted-foreground"}`} />
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
              {bucketLabel(bucket)}
            </span>
            {storyTitle && (
              <span className="truncate text-[10px] text-muted-foreground">· {storyTitle}</span>
            )}
          </div>
          <div className="mt-0.5 truncate font-display text-[13.5px] font-semibold">
            {flow.name}
          </div>
        </div>
        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
      </div>

      {/* Approval gate banner */}
      {approval && (
        <div className="mt-2 rounded border border-warning/40 bg-warning/10 p-2 text-[10.5px] text-warning">
          <AlertTriangle className="mr-1 inline size-3" />
          <b>Cần admin duyệt:</b> {approval.label}
        </div>
      )}

      {/* Progress */}
      <div className="mt-2.5">
        <div className="flex items-baseline justify-between text-[10.5px] text-muted-foreground">
          <span>
            Chương <b className="font-mono text-foreground">{flow.chaptersDone}/{flow.chaptersTotal}</b>
            {flow.chapterRange && (
              <span className="opacity-70">
                {" "}· range {flow.chapterRange.from}–{flow.chapterRange.to}
              </span>
            )}
          </span>
          <span className="font-mono">{pct.toFixed(0)}%</span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
          <div
            className={`h-full transition-all ${
              bucket === "failed" ? "bg-destructive" :
              bucket === "awaiting_approval" ? "bg-warning" :
              bucket === "done" ? "bg-success" : "bg-primary"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Live row (only when running) */}
      {bucket === "running" && (
        <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-md border border-border bg-background/40 p-1.5 text-[10px]">
          <Mini label="Ch hiện tại" value={`#${flow.currentChapter ?? "—"}`} />
          <Mini label="Throughput" value={flow.throughputPerMin ? `${flow.throughputPerMin}/min` : "—"} />
          <Mini label="ETA" value={flow.etaSec ? `${Math.round(flow.etaSec / 60)}m` : "—"} />
        </div>
      )}

      {/* Failed reason */}
      {bucket === "failed" && flow.lastError && (
        <div className="mt-2 rounded border border-destructive/30 bg-destructive/10 p-2 text-[10.5px] text-destructive">
          {flow.lastError}
        </div>
      )}

      {/* Footer details */}
      {!compact && (
        <div className="mt-2 space-y-1.5 text-[10.5px] text-muted-foreground">
          {flow.currentModel && (
            <div className="flex items-center gap-1">
              <Cpu className="size-3" />
              <span className="truncate">model <b className="text-foreground">{flow.currentModel.split("/").pop()}</b>
                {flow.currentTemplate && <> · template <b className="text-foreground">{flow.currentTemplate}</b></>}
                {flow.concurrency && <> · {flow.concurrency} song song</>}
              </span>
            </div>
          )}
          <div>
            <div className="flex items-center justify-between">
              <span><Coins className="mr-1 inline size-3" />Ngân sách</span>
              <span className="font-mono text-foreground">
                ${flow.spentUsd.toFixed(2)} / ${flow.budgetUsd.toFixed(2)}
              </span>
            </div>
            <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-background">
              <div
                className={`h-full ${spentPct > 80 ? "bg-warning" : "bg-primary/60"}`}
                style={{ width: `${spentPct}%` }}
              />
            </div>
          </div>
          {(flow.needsHumanCount ?? 0) > 0 && (
            <div className="text-warning">
              {flow.needsHumanCount} item kết quả chờ duyệt (review queue)
            </div>
          )}
        </div>
      )}
    </>
  );

  if (!storySlug) {
    return <div className={cardClass + " opacity-70 cursor-not-allowed"}>{inner}</div>;
  }
  return (
    <Link to="/admin/ai/$slug" params={{ slug: storySlug }} className={cardClass}>
      {inner}
    </Link>
  );
}

function bucketLabel(b: FlowBucket) {
  return ({
    running: "đang chạy",
    awaiting_approval: "chờ duyệt ảnh",
    paused: "tạm dừng",
    failed: "thất bại",
    done: "hoàn tất",
    draft: "nháp",
  } as const)[b];
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-mono text-[8.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="truncate font-mono text-[11px] font-semibold text-foreground">{value}</div>
    </div>
  );
}

function Stat({
  icon: Icon, label, value, hint, tone = "default",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  hint?: string;
  tone?: "default" | "primary" | "warn" | "destructive";
}) {
  const cls = {
    default: "text-foreground",
    primary: "text-primary",
    warn: "text-warning",
    destructive: "text-destructive",
  }[tone];
  return (
    <div className="rounded-lg border border-border bg-panel/60 p-3">
      <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3" />
        {label}
      </div>
      <div className={`mt-0.5 font-display text-xl font-semibold ${cls}`}>{value}</div>
      {hint && <div className="mt-0.5 text-[10px] text-muted-foreground">{hint}</div>}
    </div>
  );
}
