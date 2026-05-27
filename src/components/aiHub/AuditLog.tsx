import { useMemo, useState } from "react";
import {
  AlertTriangle, CheckCircle2, XCircle, Clock, Repeat, FileWarning,
  ThumbsUp, ThumbsDown, X,
} from "lucide-react";
import {
  aiDebugEvents, type AiDebugEvent, type AiDebugEventStatus, type AiDebugEventKind,
} from "@/data/aiPipeline";

const KIND_LABEL: Record<AiDebugEventKind, string> = {
  extraction: "Trích xuất", verifier: "Verifier", merger: "Merger",
  resolver: "Resolver", ai_ask: "Hỏi đáp", image: "Sinh ảnh",
};
const STATUS_LABEL: Record<AiDebugEventStatus, string> = {
  success: "Thành công", parse_error: "Lỗi parse", timeout: "Quá hạn",
  schema_violation: "Vi phạm schema", loop_cancelled: "Huỷ vì lặp", truncate_retry: "Retry truncate",
};

function StatusBadge({ s }: { s: AiDebugEventStatus }) {
  const map: Record<AiDebugEventStatus, { Icon: typeof CheckCircle2; cls: string }> = {
    success:           { Icon: CheckCircle2, cls: "bg-success/10 text-success ring-success/30" },
    parse_error:       { Icon: XCircle,      cls: "bg-destructive/10 text-destructive ring-destructive/30" },
    timeout:           { Icon: Clock,        cls: "bg-warning/10 text-warning ring-warning/30" },
    schema_violation:  { Icon: FileWarning,  cls: "bg-destructive/10 text-destructive ring-destructive/30" },
    loop_cancelled:    { Icon: Repeat,       cls: "bg-destructive/10 text-destructive ring-destructive/30" },
    truncate_retry:    { Icon: AlertTriangle,cls: "bg-warning/10 text-warning ring-warning/30" },
  };
  const { Icon, cls } = map[s];
  return (
    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium ring-1 ${cls}`}>
      <Icon className="h-3 w-3" /> {STATUS_LABEL[s]}
    </span>
  );
}

export function AuditLog({ storyId }: { storyId: string }) {
  const [kindFilter, setKindFilter] = useState<AiDebugEventKind | "all">("all");
  const [statusFilter, setStatusFilter] = useState<AiDebugEventStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<AiDebugEvent | null>(null);
  const [marks, setMarks] = useState<Record<string, { score?: "up" | "down"; tags: string[]; note: string }>>({});

  const rows = useMemo(() => {
    return aiDebugEvents
      .filter((e) => e.storyId === storyId)
      .filter((e) => kindFilter === "all" || e.kind === kindFilter)
      .filter((e) => statusFilter === "all" || e.status === statusFilter)
      .filter((e) => !search || (e.promptPreview + e.eventId + (e.loopKey ?? "")).toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.ts.localeCompare(a.ts));
  }, [kindFilter, statusFilter, search, storyId]);

  const loopCritical = rows.find((r) => r.status === "loop_cancelled");

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-border bg-panel/30 p-3">
        <div className="mb-2 text-xs text-muted">
          Nhật ký AI là <b>nhật ký append-only</b> ghi mọi lần gọi AI (Luật 10). Không bao giờ bị xoá. Dùng để debug, đánh giá thủ công, và feed benchmark.
        </div>
      </div>

      {loopCritical && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertTriangle className="mt-0.5 h-4 w-4" />
          <div>
            <div className="font-semibold">Phát hiện loop critical</div>
            <div className="text-xs">
              <code className="bg-destructive/20 px-1">{loopCritical.loopKey}</code> · {loopCritical.failReason}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-panel/20 p-2">
        <select className="rounded border border-border bg-background px-2 py-1 text-xs"
          value={kindFilter} onChange={(e) => setKindFilter(e.target.value as AiDebugEventKind | "all")}>
          <option value="all">Mọi loại</option>
          {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <select className="rounded border border-border bg-background px-2 py-1 text-xs"
          value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as AiDebugEventStatus | "all")}>
          <option value="all">Mọi trạng thái</option>
          {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <input className="flex-1 min-w-[200px] rounded border border-border bg-background px-2 py-1 text-xs"
          placeholder="Tìm theo prompt / eventId / loopKey…"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <span className="text-[11px] text-muted">{rows.length} sự kiện</span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-xs">
          <thead className="bg-panel/40 text-[10px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-2 py-2">Thời điểm</th>
              <th className="px-2 py-2">Loại</th>
              <th className="px-2 py-2">Trạng thái</th>
              <th className="px-2 py-2">Chương</th>
              <th className="px-2 py-2">Model</th>
              <th className="px-2 py-2 text-right">Token</th>
              <th className="px-2 py-2 text-right">Thời gian</th>
              <th className="px-2 py-2 text-right">Chi phí</th>
              <th className="px-2 py-2">Đánh giá</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const mark = marks[e.eventId] ?? { tags: [], note: "" };
              return (
                <tr key={e.eventId}
                  className="cursor-pointer border-t border-border hover:bg-panel/30"
                  onClick={() => setOpen(e)}>
                  <td className="px-2 py-2 font-mono text-[10px] text-muted">{e.ts.slice(11)}</td>
                  <td className="px-2 py-2">{KIND_LABEL[e.kind]}</td>
                  <td className="px-2 py-2"><StatusBadge s={e.status} /></td>
                  <td className="px-2 py-2">{e.chapterNo ?? "—"}</td>
                  <td className="px-2 py-2 font-mono text-[10px]">{e.model}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{e.tokensIn + e.tokensOut}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{(e.durationMs / 1000).toFixed(1)}s</td>
                  <td className="px-2 py-2 text-right tabular-nums">${e.costUsd.toFixed(3)}</td>
                  <td className="px-2 py-2">
                    {mark.score === "up" || e.reviewerScore === "up" ? (
                      <ThumbsUp className="h-3 w-3 text-success" />
                    ) : mark.score === "down" || e.reviewerScore === "down" ? (
                      <ThumbsDown className="h-3 w-3 text-destructive" />
                    ) : <span className="text-muted">—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/40" onClick={() => setOpen(null)}>
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-background p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted">eventId · {open.eventId}{open.parentEventId && <> · parent {open.parentEventId}</>}</div>
                <div className="text-lg font-semibold">{KIND_LABEL[open.kind]} · ch {open.chapterNo ?? "—"}</div>
              </div>
              <button className="rounded p-1 hover:bg-panel" onClick={() => setOpen(null)}><X className="h-4 w-4" /></button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <Cell label="Trạng thái"><StatusBadge s={open.status} /></Cell>
              <Cell label="Model"><span className="font-mono">{open.model}</span></Cell>
              <Cell label="Token vào / ra">{open.tokensIn} / {open.tokensOut}</Cell>
              <Cell label="Chi phí">${open.costUsd.toFixed(4)}</Cell>
              <Cell label="Thời gian">{(open.durationMs / 1000).toFixed(2)}s</Cell>
              <Cell label="Prompt hash"><span className="font-mono text-[10px]">{open.promptHash}</span></Cell>
              {open.loopKey && <Cell label="Loop key"><code className="text-[10px] text-destructive">{open.loopKey}</code></Cell>}
              {open.machineReasonCodes && <Cell label="Mã lý do">{open.machineReasonCodes.join(", ")}</Cell>}
            </div>

            <Section title="Prompt (preview)">
              <pre className="whitespace-pre-wrap rounded bg-panel/40 p-2 text-[11px]">{open.promptPreview}</pre>
            </Section>
            <Section title="Response (raw)">
              <pre className="whitespace-pre-wrap rounded bg-panel/40 p-2 text-[11px]">{open.responseRaw}</pre>
            </Section>
            {open.responseParsed && (
              <Section title="Response (parsed)">
                <div className="rounded bg-panel/40 p-2 text-[11px]">{open.responseParsed}</div>
              </Section>
            )}
            {open.failReason && (
              <Section title="Lý do thất bại">
                <div className="rounded border border-destructive/30 bg-destructive/10 p-2 text-[11px] text-destructive">{open.failReason}</div>
              </Section>
            )}

            <Section title="Đánh giá thủ công (Luật 10 — feed benchmark)">
              <div className="flex items-center gap-2">
                <button onClick={() => setMarks((m) => ({ ...m, [open.eventId]: { ...(m[open.eventId] ?? { tags: [], note: "" }), score: "up" } }))}
                  className={`flex items-center gap-1 rounded border border-border px-2 py-1 text-xs ${marks[open.eventId]?.score === "up" ? "bg-success/10 text-success" : ""}`}>
                  <ThumbsUp className="h-3 w-3" /> Tốt
                </button>
                <button onClick={() => setMarks((m) => ({ ...m, [open.eventId]: { ...(m[open.eventId] ?? { tags: [], note: "" }), score: "down" } }))}
                  className={`flex items-center gap-1 rounded border border-border px-2 py-1 text-xs ${marks[open.eventId]?.score === "down" ? "bg-destructive/10 text-destructive" : ""}`}>
                  <ThumbsDown className="h-3 w-3" /> Tệ
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {["good_citation", "hallucination", "transient_leak", "identity_split", "schema_mismatch"].map((t) => {
                  const active = marks[open.eventId]?.tags.includes(t);
                  return (
                    <button key={t} onClick={() => setMarks((m) => {
                      const cur = m[open.eventId] ?? { tags: [], note: "" };
                      const tags = active ? cur.tags.filter((x) => x !== t) : [...cur.tags, t];
                      return { ...m, [open.eventId]: { ...cur, tags } };
                    })}
                      className={`rounded px-1.5 py-0.5 text-[10px] ring-1 ${active ? "bg-primary/15 text-primary ring-primary/30" : "ring-border text-muted"}`}>
                      #{t}
                    </button>
                  );
                })}
              </div>
              <textarea
                className="mt-2 w-full rounded border border-border bg-background p-2 text-xs"
                rows={2} placeholder="Ghi chú tiếng Việt…"
                value={marks[open.eventId]?.note ?? ""}
                onChange={(e) => setMarks((m) => ({ ...m, [open.eventId]: { ...(m[open.eventId] ?? { tags: [], note: "" }), note: e.target.value } }))}
              />
            </Section>
          </div>
        </div>
      )}
    </div>
  );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded border border-border bg-panel/20 p-2">
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted">{title}</div>
      {children}
    </div>
  );
}
