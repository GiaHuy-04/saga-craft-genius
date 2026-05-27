import { useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  StopCircle,
  Workflow,
  Zap,
  AlertCircle,
  Info,
} from "lucide-react";
import {
  aiFlows,
  aiModels,
  templates,
  workflowPresets,
  type AIFlow,
  type ExecutionMode,
  type TemplateProgress,
} from "@/data/aiPipeline";
import type { Story } from "@/data/stories";

type Props = {
  story: Story;
  flows: AIFlow[];
  onSetStatus: (id: string, status: AIFlow["status"]) => void;
  onJumpToFlow: () => void;
};

const TEMPLATE_LABEL: Record<string, string> = {
  character: "Nhân vật",
  faction: "Phe phái",
  location: "Địa điểm",
  relationship: "Quan hệ",
  cultivation: "Tu luyện",
  map: "Bản đồ",
  timeline: "Mốc thời gian",
  visual_traits: "Đặc điểm hình thể",
  relation_events: "Sự kiện quan hệ",
  character_attributes: "Thuộc tính nhân vật",
  location_events: "Sự kiện địa điểm",
  faction_events: "Sự kiện phe phái",
  scenes: "Cảnh",
  identity_claims: "Xác nhận danh tính",
};

const ATOMIC_TEMPLATES = templates.filter((t) => t.type !== "full_enrichment");

export function EnrichmentConsole({ story, flows, onSetStatus, onJumpToFlow }: Props) {
  const storyFlows = flows.filter((f) => f.scope.includes(story.slug));
  const liveFlow = storyFlows.find((f) => f.status === "đang chạy");

  /* --- form state (chỉ là mock, không gọi backend) --- */
  const [from, setFrom] = useState(liveFlow?.chapterRange?.from ?? 1);
  const [to, setTo] = useState(liveFlow?.chapterRange?.to ?? Math.min(20, story.totalChapters));
  const [maxTokens, setMaxTokens] = useState(4096);
  const [batchSize, setBatchSize] = useState(5);
  const [presetId, setPresetId] = useState("preset_full");
  const [selectedTpl, setSelectedTpl] = useState<Set<string>>(
    new Set(workflowPresets.find((p) => p.id === "preset_full")!.templates),
  );
  const [combined, setCombined] = useState(true);
  const [executionMode, setExecutionMode] = useState<ExecutionMode>("combined_json");
  const [gapRounds, setGapRounds] = useState(1);
  const [skipHashed, setSkipHashed] = useState(true);
  const [modelExtract, setModelExtract] = useState(aiModels[0].id);
  const [modelVerifier, setModelVerifier] = useState(aiModels[1].id);

  /* preset → templates */
  const choosePreset = (id: string) => {
    setPresetId(id);
    const p = workflowPresets.find((x) => x.id === id);
    if (!p) return;
    if (p.id !== "preset_custom") {
      setSelectedTpl(new Set(p.templates));
      setExecutionMode(p.executionMode);
      setCombined(p.executionMode === "combined_json");
    }
  };

  /* progress per template — đọc từ live flow nếu có */
  const tplProgress: Record<string, TemplateProgress | undefined> = useMemo(() => {
    const m: Record<string, TemplateProgress | undefined> = {};
    liveFlow?.templateProgress?.forEach((p) => (m[p.template] = p));
    return m;
  }, [liveFlow]);

  const enrichedUpTo = liveFlow?.enrichedUpTo ?? 0;
  const overallPct = Math.round((enrichedUpTo / story.totalChapters) * 100);

  return (
    <div className="space-y-5">
      {/* ═════════ Hero: tổng quan tiến độ truyện này ═════════ */}
      <section className="rounded-xl border border-border bg-panel/60 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Tiến độ enrichment · {story.title}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-2xl font-semibold">
                {enrichedUpTo.toLocaleString()}
              </span>
              <span className="text-sm text-muted-foreground">
                / {story.totalChapters.toLocaleString()} chương đã enrich ({overallPct}%)
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          {liveFlow ? (
            <LiveFlowCard flow={liveFlow} onSetStatus={onSetStatus} onJumpToFlow={onJumpToFlow} />
          ) : (
            <div className="w-[340px] shrink-0 rounded-lg border border-dashed border-border bg-background/40 p-4 text-center text-[12px] text-muted-foreground">
              Không có luồng đang chạy. Cấu hình bên dưới rồi bấm <b>Khởi chạy</b>.
            </div>
          )}
        </div>
      </section>

      {/* ═════════ Khoá cứng prompt (collapsed bằng accordion) ═════════ */}
      <LockedRules />

      {/* ═════════ 2 cột: cấu hình | model + gap-fill ═════════ */}
      <div className="grid grid-cols-3 gap-5">
        {/* TRÁI: 3 bước cấu hình */}
        <div className="col-span-2 space-y-5">
          {/* B1: Phạm vi */}
          <ConsoleCard
            step={1}
            icon={Workflow}
            title="Phạm vi chương"
            hint="Khoanh vùng AI sẽ xử lý. Để batch=1 nếu muốn 1 job duy nhất."
          >
            <div className="grid grid-cols-4 gap-3">
              <Field label="Từ chương">
                <input
                  type="number"
                  min={1}
                  max={story.totalChapters}
                  value={from}
                  onChange={(e) => setFrom(Number(e.target.value))}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
                />
              </Field>
              <Field label="Đến chương">
                <input
                  type="number"
                  min={from}
                  max={story.totalChapters}
                  value={to}
                  onChange={(e) => setTo(Number(e.target.value))}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
                />
              </Field>
              <Field label="Max output tokens">
                <input
                  type="number"
                  min={512}
                  step={512}
                  value={maxTokens}
                  onChange={(e) => setMaxTokens(Number(e.target.value))}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
                />
              </Field>
              <Field label="Batch chương / job">
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
                />
              </Field>
            </div>
            <div className="mt-2 text-[11px] text-muted-foreground">
              Range {to - from + 1} chương · batch {batchSize} = {Math.ceil((to - from + 1) / batchSize)} job
              song song.
            </div>
          </ConsoleCard>

          {/* B2: Preset + atomic templates */}
          <ConsoleCard
            step={2}
            icon={Layers}
            title="Workflow preset + atomic templates"
            hint="Preset là combo dựng sẵn. Có thể bật/tắt từng template phía dưới."
          >
            <div className="mb-3 flex flex-wrap gap-2">
              {workflowPresets.map((p) => (
                <button
                  key={p.id}
                  onClick={() => choosePreset(p.id)}
                  className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition ${
                    presetId === p.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="rounded-md border border-border/60 bg-background/40 p-2 text-[11px] text-muted-foreground">
              {workflowPresets.find((p) => p.id === presetId)?.description}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {ATOMIC_TEMPLATES.map((t) => {
                const checked = selectedTpl.has(t.type);
                const prog = tplProgress[t.type];
                return (
                  <label
                    key={t.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 text-[12px] transition ${
                      checked
                        ? "border-primary/50 bg-primary/5"
                        : "border-border bg-background/40 hover:border-border"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const next = new Set(selectedTpl);
                        if (e.target.checked) next.add(t.type);
                        else next.delete(t.type);
                        setSelectedTpl(next);
                        setPresetId("preset_custom");
                      }}
                      className="mt-0.5 accent-primary"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium">{TEMPLATE_LABEL[t.type] ?? t.type}</span>
                        <span className="font-mono text-[9px] text-muted-foreground">
                          ({t.type})
                        </span>
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-[10.5px] text-muted-foreground">
                        {t.description}
                      </div>
                      {prog && (
                        <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                          <span
                            className={`inline-block size-1.5 rounded-full ${
                              prog.status === "running"
                                ? "animate-pulse bg-primary"
                                : prog.status === "ok"
                                  ? "bg-emerald-500"
                                  : prog.status === "partial"
                                    ? "bg-warning"
                                    : "bg-muted"
                            }`}
                          />
                          <span className="font-mono text-muted-foreground">
                            {prog.done}/{prog.total} ch
                          </span>
                          {prog.missingFields ? (
                            <span className="text-warning">· thiếu {prog.missingFields} field</span>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between rounded-md border border-border/60 bg-background/40 px-3 py-2">
              <label className="flex items-center gap-2 text-[12px]">
                <input
                  type="checkbox"
                  checked={combined}
                  onChange={(e) => {
                    setCombined(e.target.checked);
                    setExecutionMode(e.target.checked ? "combined_json" : "sequential");
                  }}
                  className="accent-primary"
                />
                <span>
                  <b>Gộp nhiều template trong 1 AI call</b>
                  <span className="ml-1 text-muted-foreground">
                    (combined-JSON · tiết kiệm token, cần model mạnh)
                  </span>
                </span>
              </label>
              <span className="font-mono text-[10px] text-muted-foreground">
                Đã chọn {selectedTpl.size}/{ATOMIC_TEMPLATES.length}
              </span>
            </div>
          </ConsoleCard>

          {/* B3: Khởi chạy */}
          <ConsoleCard
            step={3}
            icon={Sparkles}
            title="Khởi chạy"
            hint="Bước 2 chỉ chọn phần việc. Bước 3 mới tạo job và đưa vào hàng chạy."
          >
            <div className="grid grid-cols-3 gap-2">
              <LaunchButton
                tone="ghost"
                title="Chạy 1 mục đầu"
                desc="Test nhanh model & cấu hình bằng template đầu tiên đang được tick."
                onClick={() => alert("Mock · chạy 1 mục đầu")}
              />
              <LaunchButton
                tone="primary"
                title="Chạy các mục đã chọn"
                desc={`Chạy ${selectedTpl.size} template trong phạm vi ch ${from}–${to}.`}
                onClick={() => alert("Mock · chạy các mục đã chọn")}
              />
              <LaunchButton
                tone="ghost"
                title="Chạy tiếp phần còn thiếu"
                desc="Dùng sau một lượt đã chạy, để tiếp tục/bù phần còn thiếu thay vì bắt đầu lại từ đầu."
                onClick={() => alert("Mock · gap-fill tiếp")}
              />
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-md border border-warning/30 bg-warning/5 p-2.5 text-[11px] text-warning">
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>
                Mỗi truyện chỉ nên có <b>1 luồng chính</b> để tránh ghi đè dữ liệu nhân vật/quan
                hệ. Muốn chạy song song → mở luồng khác truyện.
              </span>
            </div>
          </ConsoleCard>
        </div>

        {/* PHẢI: Model picker + Gap-fill + per-template progress */}
        <div className="space-y-5">
          {/* Model */}
          <ConsoleCard icon={Cpu} title="Model picker" compact>
            <Field label="Extraction model">
              <select
                value={modelExtract}
                onChange={(e) => setModelExtract(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                {aiModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} · ${m.pricePer1kIn}/1k in · ctx {m.contextK}k
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Verifier (Pass-2)">
              <select
                value={modelVerifier}
                onChange={(e) => setModelVerifier(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                {aiModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} · ${m.pricePer1kOut}/1k out
                  </option>
                ))}
              </select>
            </Field>
            <div className="mt-2 rounded-md border border-border/60 bg-background/40 p-2 text-[10.5px] text-muted-foreground">
              {aiModels.find((m) => m.id === modelExtract)?.good}
            </div>
          </ConsoleCard>

          {/* Gap-fill */}
          <ConsoleCard icon={RotateCcw} title="Gap-fill + skip" compact>
            <Field label={`Số round gap-fill (0–3) · đang chọn ${gapRounds}`}>
              <input
                type="range"
                min={0}
                max={3}
                value={gapRounds}
                onChange={(e) => setGapRounds(Number(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="mt-1 text-[10.5px] text-muted-foreground">
                Chạy {gapRounds} round bù sau round 0.
              </div>
            </Field>
            <label className="mt-2 flex cursor-pointer items-start gap-2 text-[11.5px]">
              <input
                type="checkbox"
                checked={skipHashed}
                onChange={(e) => setSkipHashed(e.target.checked)}
                className="mt-0.5 accent-primary"
              />
              <span>
                Skip chương đã enrich (sourceHash ổn định)
                <span className="block text-[10px] text-muted-foreground">
                  bật để chạy nhanh trên truyện đã chạm.
                </span>
              </span>
            </label>
          </ConsoleCard>

          {/* Tiến độ enrich theo bucket */}
          {liveFlow?.templateProgress?.length ? (
            <ConsoleCard icon={Activity} title="Tiến độ enrich + reset theo range" compact>
              <div className="space-y-1.5">
                {liveFlow.templateProgress.map((p) => (
                  <div key={p.template} className="flex items-center justify-between text-[11.5px]">
                    <span>{TEMPLATE_LABEL[p.template] ?? p.template}</span>
                    <span className="font-mono text-muted-foreground">
                      {p.done}/{p.total}
                    </span>
                  </div>
                ))}
              </div>
              <button className="mt-3 w-full rounded-md bg-destructive/15 px-3 py-2 text-[11.5px] font-medium text-destructive transition hover:bg-destructive/25">
                Reset enrich trong range
              </button>
              <div className="mt-2 text-[10px] text-muted-foreground">
                Nút này xoá trạng thái enrich trong khoảng ch {from}–{to} của các template đã tick.
              </div>
            </ConsoleCard>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ═════════ Sub-components ═════════ */

function LiveFlowCard({
  flow,
  onSetStatus,
  onJumpToFlow,
}: {
  flow: AIFlow;
  onSetStatus: (id: string, status: AIFlow["status"]) => void;
  onJumpToFlow: () => void;
}) {
  return (
    <div className="w-[340px] shrink-0 rounded-lg border border-primary/40 bg-primary/5 p-3">
      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-primary">
        <span className="size-1.5 animate-pulse rounded-full bg-primary" />
        Đang chạy ngay bây giờ
      </div>
      <div className="mt-1 truncate font-display text-[13px] font-semibold">{flow.name}</div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
        <Stat label="Chương" value={`${flow.currentChapter ?? "—"}`} />
        <Stat label="Template" value={flow.currentTemplate ?? "—"} />
        <Stat
          label="Model"
          value={(flow.currentModel ?? "").split("/").pop() ?? "—"}
        />
        <Stat label="ETA" value={flow.etaSec ? `${Math.round(flow.etaSec / 60)} phút` : "—"} />
        <Stat label="Throughput" value={`${flow.throughputPerMin ?? 0}/phút`} />
        <Stat label="Concurrency" value={`${flow.concurrency ?? 1}`} />
      </div>
      <div className="mt-2 flex gap-1">
        <button
          onClick={() => onSetStatus(flow.id, "tạm dừng")}
          className="flex flex-1 items-center justify-center gap-1 rounded-md bg-background px-2 py-1.5 text-[11px] hover:bg-background/70"
        >
          <Pause className="size-3" /> Tạm dừng
        </button>
        <button
          onClick={() => onSetStatus(flow.id, "thất bại")}
          className="flex flex-1 items-center justify-center gap-1 rounded-md bg-destructive/15 px-2 py-1.5 text-[11px] text-destructive hover:bg-destructive/25"
        >
          <StopCircle className="size-3" /> Dừng
        </button>
        <button
          onClick={onJumpToFlow}
          className="flex items-center justify-center gap-1 rounded-md bg-primary px-2 py-1.5 text-[11px] text-primary-foreground hover:brightness-110"
        >
          Chi tiết <ChevronRight className="size-3" />
        </button>
      </div>
    </div>
  );
}

function LockedRules() {
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-lg border border-warning/30 bg-warning/5">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[12px] text-warning"
      >
        <Info className="size-3.5" />
        <span className="flex-1 font-semibold">
          3 khoá cứng prompt — áp dụng cho mọi call enrichment
        </span>
        <span className="font-mono text-[10px]">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="grid grid-cols-3 gap-3 border-t border-warning/20 p-4 text-[11px]">
          <Locked
            n={1}
            title="KHÔNG TÓM TẮT"
            body="Chỉ trả dữ liệu khớp schema. Câu prose ngoài schema bị coi là vi phạm. Thiếu evidence → BỎ field, KHÔNG bịa 'chưa rõ'."
          />
          <Locked
            n={2}
            title="GEN THEO MẪU"
            body='Output phải là JSON envelope {"items":[…], "hasMore": false}. Mỗi item phải có chapterNo, paragraphIndex, exactSourceText verbatim, confidence.'
          />
          <Locked
            n={3}
            title="HẾT TOKEN GEN TIẾP"
            body='Khi max_output_tokens không đủ, dừng tại item *đã đóng* gần nhất, đặt hasMore=true. Continuation call chỉ chứa item *mới*, không lặp lại.'
          />
        </div>
      )}
    </section>
  );
}

function Locked({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="rounded-md border border-warning/30 bg-background/40 p-2.5">
      <div className="font-mono text-[10px] font-bold text-warning">
        KHOÁ {n} — {title}
      </div>
      <p className="mt-1 text-[10.5px] leading-snug text-muted-foreground">{body}</p>
    </div>
  );
}

function ConsoleCard({
  step,
  icon: Icon,
  title,
  hint,
  compact,
  children,
}: {
  step?: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  hint?: string;
  compact?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`rounded-lg border border-border bg-panel/60 ${compact ? "p-4" : "p-5"}`}
    >
      <header className="mb-3 flex items-start gap-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary/15 text-primary">
          {step ? (
            <span className="font-mono text-[11px] font-bold">{step}</span>
          ) : (
            <Icon className="size-3.5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[13.5px] font-semibold">{title}</h3>
          {hint && <p className="text-[10.5px] text-muted-foreground">{hint}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-background/60 px-2 py-1.5">
      <div className="font-mono text-[8.5px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="truncate font-mono text-[11px] font-medium">{value}</div>
    </div>
  );
}

function LaunchButton({
  tone,
  title,
  desc,
  onClick,
}: {
  tone: "primary" | "ghost";
  title: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`group rounded-md border p-3 text-left transition ${
        tone === "primary"
          ? "border-primary/50 bg-primary/10 hover:bg-primary/15"
          : "border-border bg-background/40 hover:border-border hover:bg-background/60"
      }`}
    >
      <div className="flex items-center gap-1.5">
        {tone === "primary" ? (
          <Play className="size-3.5 text-primary" />
        ) : (
          <Zap className="size-3.5 text-muted-foreground" />
        )}
        <span className="font-display text-[12.5px] font-semibold">{title}</span>
      </div>
      <p className="mt-1 text-[10.5px] leading-snug text-muted-foreground">{desc}</p>
    </button>
  );
}
