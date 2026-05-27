import { AlertTriangle, Repeat, Layers } from "lucide-react";
import { flowLoopEvents, flowTruncateRecovery } from "@/data/aiPipeline";

/** Banner cảnh báo loop + truncate recovery cho 1 flow (Luật 7, 15). */
export function FlowAlerts({ flowId }: { flowId: string }) {
  const loops = flowLoopEvents[flowId] ?? [];
  const trunc = flowTruncateRecovery[flowId];
  if (loops.length === 0 && !trunc) return null;

  return (
    <div className="space-y-2">
      {loops.map((l) => (
        <div
          key={l.loopKey}
          className={`flex items-start gap-2 rounded-md border p-2 text-xs ${
            l.level === "critical"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-warning/40 bg-warning/10 text-warning"
          }`}
        >
          <Repeat className="mt-0.5 h-3.5 w-3.5" />
          <div className="flex-1">
            <div className="font-semibold">
              {l.level === "critical" ? "Loop critical — đã huỷ" : "Loop warning — đang theo dõi"}
              <span className="ml-2 font-mono text-[10px] opacity-80">{l.count}/{l.threshold}</span>
            </div>
            <div>{l.reason}</div>
            <div className="mt-1 font-mono text-[10px] opacity-80">key: {l.loopKey}</div>
          </div>
        </div>
      ))}

      {trunc && (
        <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 p-2 text-xs text-warning">
          <Layers className="mt-0.5 h-3.5 w-3.5" />
          <div className="flex-1">
            <div className="font-semibold">
              Truncate recovery — chương {trunc.chapter} đang shrink prompt (Luật 15)
            </div>
            <div className="mt-1 flex items-center gap-1 font-mono text-[10px]">
              {trunc.ladder.map((tok, i) => (
                <span
                  key={i}
                  className={`rounded px-1.5 py-0.5 ${
                    i < trunc.currentStep ? "bg-destructive/20 line-through opacity-60"
                    : i === trunc.currentStep ? "bg-warning/40 text-foreground"
                    : "bg-panel/40 opacity-60"
                  }`}
                >
                  {tok / 1000}k
                </span>
              ))}
              {trunc.floorHit && <span className="ml-2 text-destructive">⛔ Đã chạm sàn — chuyển manual review</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Mini banner cảnh báo loop critical ở cấp tab Luồng (tổng) */
export function GlobalLoopBanner() {
  const allCriticals = Object.entries(flowLoopEvents).flatMap(([flowId, evts]) =>
    evts.filter((e) => e.level === "critical").map((e) => ({ flowId, ...e })),
  );
  if (allCriticals.length === 0) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
      <AlertTriangle className="mt-0.5 h-4 w-4" />
      <div>
        <div className="font-semibold">{allCriticals.length} loop critical trong toàn hệ thống</div>
        <div className="text-xs">
          Loop Detector (Luật 7) đã tự huỷ các vòng lặp vô tận. Kiểm tra Nhật ký AI để xem chi tiết.
        </div>
      </div>
    </div>
  );
}
