import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, Clock, AlertTriangle, ChevronDown, ChevronRight, FileText } from "lucide-react";
import {
  MACHINE_REASON_META, reasonOf, type ReviewItem, type MachineReasonCode,
  provisionalEntities, crossLinkProposals,
} from "@/data/aiPipeline";

/** Hàng chờ duyệt — phân nhóm theo machineReasonCode (Luật 5, 10).
 * Phân biệt rõ với "admin gate" ở tab Luồng AI (kế hoạch chạy, trước khi tốn token). */
export function ReviewQueueV2({
  reviews,
  onDecide,
}: {
  reviews: ReviewItem[];
  onDecide: (id: string, status: "approved" | "rejected") => void;
}) {
  const pending = reviews.filter((r) => r.status === "pending");
  const grouped = useMemo(() => {
    const m = new Map<string, { code: MachineReasonCode; items: ReviewItem[] }[]>();
    for (const it of pending) {
      const code = reasonOf(it);
      const grp = MACHINE_REASON_META[code].group;
      if (!m.has(grp)) m.set(grp, []);
      const list = m.get(grp)!;
      let bucket = list.find((b) => b.code === code);
      if (!bucket) { bucket = { code, items: [] }; list.push(bucket); }
      bucket.items.push(it);
    }
    return m;
  }, [pending]);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ Identity: true, Visual: true });

  return (
    <div className="space-y-4">
      <ContextBar pendingCount={pending.length} />

      {/* Provisional entity section (Luật 16) */}
      {provisionalEntities.length > 0 && (
        <ProvisionalSection />
      )}

      {/* Cross-link section (Luật 12) */}
      {crossLinkProposals.length > 0 && (
        <CrossLinkSection />
      )}

      {Array.from(grouped.entries()).map(([grp, buckets]) => {
        const open = openGroups[grp] ?? false;
        const total = buckets.reduce((s, b) => s + b.items.length, 0);
        return (
          <div key={grp} className="rounded-lg border border-border bg-panel/30">
            <button
              className="flex w-full items-center justify-between px-3 py-2 text-left"
              onClick={() => setOpenGroups((s) => ({ ...s, [grp]: !open }))}
            >
              <div className="flex items-center gap-2">
                {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                <span className="text-sm font-semibold">{grp}</span>
                <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">{total} item</span>
              </div>
            </button>
            {open && (
              <div className="space-y-3 border-t border-border p-3">
                {buckets.map((b) => (
                  <BucketBlock key={b.code} bucket={b} onDecide={onDecide} />
                ))}
              </div>
            )}
          </div>
        );
      })}

      {pending.length === 0 && (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
          Không có item nào chờ duyệt. AI đang tự xử lý mọi thứ trong ngưỡng cho phép.
        </div>
      )}
    </div>
  );
}

function ContextBar({ pendingCount }: { pendingCount: number }) {
  return (
    <div className="rounded-lg border border-border bg-panel/40 p-3 text-xs">
      <div className="mb-1 font-semibold">Hàng chờ duyệt là gì?</div>
      <div className="text-muted">
        Đây là <b>kết quả AI đã trích xuất</b> nhưng AI tự đánh giá là không đủ tự tin để publish thẳng (confidence thấp,
        nguồn yếu, mâu thuẫn canonical, hoặc impact cao). Khác với <b>"Chờ admin duyệt"</b> ở tab Luồng AI —
        cái đó duyệt <b>kế hoạch chạy</b> trước khi tốn token.
      </div>
      <div className="mt-2 flex items-center gap-3 text-[11px]">
        <span className="rounded bg-warning/15 px-1.5 py-0.5 text-warning">{pendingCount} item chờ</span>
        <span className="text-muted">Bulk-approve chỉ mở khi cùng lý do + confidence ≥ 0.85</span>
      </div>
    </div>
  );
}

function BucketBlock({
  bucket,
  onDecide,
}: {
  bucket: { code: MachineReasonCode; items: ReviewItem[] };
  onDecide: (id: string, status: "approved" | "rejected") => void;
}) {
  const meta = MACHINE_REASON_META[bucket.code];
  const canBulk = bucket.items.every((it) => Math.min(it.extractionConfidence, it.verificationConfidence) >= 0.85);
  return (
    <div className="rounded-md border border-border bg-background/40 p-3">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">{meta.label}</div>
          <div className="text-[11px] text-muted">{meta.vi}</div>
        </div>
        {canBulk && (
          <button
            className="rounded border border-success/40 bg-success/10 px-2 py-1 text-[11px] text-success hover:bg-success/20"
            onClick={() => bucket.items.forEach((it) => onDecide(it.id, "approved"))}
          >
            Duyệt cả nhóm ({bucket.items.length})
          </button>
        )}
      </div>
      <div className="space-y-2">
        {bucket.items.map((it) => <ReviewCard key={it.id} item={it} onDecide={onDecide} />)}
      </div>
    </div>
  );
}

function ReviewCard({ item, onDecide }: { item: ReviewItem; onDecide: (id: string, s: "approved" | "rejected") => void }) {
  const conf = Math.min(item.extractionConfidence, item.verificationConfidence);
  const confTone = conf >= 0.85 ? "text-success" : conf >= 0.7 ? "text-warning" : "text-destructive";
  return (
    <div className="rounded border border-border bg-panel/30 p-3 text-xs">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px]">
        <span className="rounded bg-primary/10 px-1.5 py-0.5 font-medium uppercase tracking-wider text-primary">{item.itemType}</span>
        <span className="rounded bg-panel px-1.5 py-0.5 text-muted">Ch.{item.chapterNo} §{item.paragraphIndex}</span>
        <span className={`font-mono ${confTone}`}>conf {(conf * 100).toFixed(0)}%</span>
        <span className="font-mono text-muted">impact {(item.changeRisk * 100).toFixed(0)}%</span>
        <span className="ml-auto text-muted">{item.sourceSupportLevel} · {item.valueLevel}</span>
      </div>

      <div className="mb-2 rounded border-l-2 border-primary/50 bg-panel/40 p-2 text-[11px] italic">
        <FileText className="mr-1 inline h-3 w-3 text-muted" />
        "{item.exactSourceText}"
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded border border-success/30 bg-success/5 p-2">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-success">Nếu DUYỆT</div>
          <div className="text-foreground/80">{item.consequences}</div>
        </div>
        <div className="rounded border border-destructive/30 bg-destructive/5 p-2">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-destructive">Nếu TỪ CHỐI</div>
          <div className="text-foreground/80">{item.rejectMeans}</div>
        </div>
      </div>

      <div className="mt-2 text-[11px] text-muted">
        AI đề xuất: <span className="font-mono text-foreground">{item.proposedAction}</span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button onClick={() => onDecide(item.id, "approved")}
          className="flex items-center gap-1 rounded bg-success/15 px-3 py-1 text-[11px] font-medium text-success hover:bg-success/25">
          <CheckCircle2 className="h-3 w-3" /> Duyệt
        </button>
        <button onClick={() => onDecide(item.id, "rejected")}
          className="flex items-center gap-1 rounded bg-destructive/15 px-3 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/25">
          <XCircle className="h-3 w-3" /> Từ chối
        </button>
        <button className="flex items-center gap-1 rounded border border-border px-3 py-1 text-[11px] text-muted hover:bg-panel">
          <Clock className="h-3 w-3" /> Hoãn
        </button>
      </div>
    </div>
  );
}

function ProvisionalSection() {
  return (
    <div className="rounded-lg border border-border bg-panel/30 p-3">
      <div className="mb-2 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-warning" />
        <div className="text-sm font-semibold">Nhân vật tạm danh (Luật 16)</div>
        <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[10px] text-warning">{provisionalEntities.length}</span>
      </div>
      <div className="mb-2 text-[11px] text-muted">
        Nhân vật chưa có tên thật — chỉ có mô tả (vd. "Hắc bào lão giả"). Khi đọc tiếp gặp đoạn lộ danh,
        AI đề xuất merge vào canonical. Bạn xác nhận hoặc tách thành nhân vật riêng.
      </div>
      <div className="space-y-2">
        {provisionalEntities.map((p) => (
          <div key={p.id} className="rounded border border-border bg-background/40 p-2 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{p.descriptorTrigger}</div>
                <div className="text-[10px] text-muted">{p.appearance} · ch {p.firstSeenChapter}-{p.lastSeenChapter}</div>
              </div>
              {p.isRevealed ? (
                <span className="rounded bg-success/10 px-1.5 py-0.5 text-[10px] text-success">Đã lộ danh</span>
              ) : (
                <span className="rounded bg-muted/15 px-1.5 py-0.5 text-[10px] text-muted">Chưa lộ</span>
              )}
            </div>
            {p.mergeProposal && (
              <div className="mt-2 rounded border border-warning/30 bg-warning/5 p-2 text-[11px]">
                AI đề xuất merge → <b>{p.mergeProposal.realEntityName}</b>
                <span className="text-muted"> · {p.mergeProposal.claimKind} · conf {(p.mergeProposal.confidence * 100).toFixed(0)}% · revealed at ch {p.mergeProposal.revealedAtChapter}</span>
                <div className="mt-2 flex gap-2">
                  <button className="rounded bg-success/15 px-2 py-0.5 text-[11px] text-success">Xác nhận merge</button>
                  <button className="rounded bg-destructive/15 px-2 py-0.5 text-[11px] text-destructive">Tách riêng</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CrossLinkSection() {
  return (
    <div className="rounded-lg border border-border bg-panel/30 p-3">
      <div className="mb-2 flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-primary" />
        <div className="text-sm font-semibold">Liên kết 1-1 (Luật 12)</div>
        <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] text-primary">{crossLinkProposals.length}</span>
      </div>
      <div className="mb-2 text-[11px] text-muted">
        Cùng một thực thể xuất hiện dưới 2 danh tính (chuyển sinh / cải trang / mạo danh / nhập xác). Cần duyệt thủ công vì impact lên timeline rất lớn.
      </div>
      <div className="space-y-2">
        {crossLinkProposals.map((c) => (
          <div key={c.id} className="rounded border border-border bg-background/40 p-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{c.aName}</span>
              <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">{c.kind}</span>
              <span className="font-semibold">{c.bName}</span>
              <span className="ml-auto font-mono text-[10px] text-muted">conf {(c.confidence * 100).toFixed(0)}%</span>
            </div>
            <div className="mt-1 italic text-[11px] text-muted">"{c.evidenceQuote}"</div>
            <div className="mt-1 text-[10px] text-muted">ch {c.fromChapter}-{c.toChapter ?? "?"} · revealed at ch {c.revealedAtChapter}</div>
            <div className="mt-2 flex gap-2">
              <button className="rounded bg-success/15 px-2 py-0.5 text-[11px] text-success">Xác nhận liên kết</button>
              <button className="rounded bg-destructive/15 px-2 py-0.5 text-[11px] text-destructive">Từ chối</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
