import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Cpu, Layers, PlayCircle, Settings2, Sparkles,
} from "lucide-react";
import { useAdminStory } from "@/stores/adminStore";
import {
  workflowPresets, aiModels, type ExecutionMode,
} from "@/data/aiPipeline";
import { Stepper } from "./admin.ai.new.index";

export const Route = createFileRoute("/admin/ai/new/$slug")({
  component: ConfigureFlowStep,
});

function ConfigureFlowStep() {
  const { slug } = Route.useParams();
  const story = useAdminStory(slug);
  const navigate = useNavigate();

  const [presetId, setPresetId] = useState("preset_full");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(Math.min(50, story?.totalChapters ?? 50));
  const [mode, setMode] = useState<ExecutionMode>("combined_json");
  const [gapFill, setGapFill] = useState(true);
  const [extractModel, setExtractModel] = useState("google/gemini-3-flash-preview");
  const [verifyModel, setVerifyModel] = useState("google/gemini-2.5-pro");
  const [budget, setBudget] = useState(2.5);
  const [name, setName] = useState("");

  const preset = workflowPresets.find((p) => p.id === presetId)!;
  const chapters = Math.max(0, to - from + 1);

  // Ước lượng nhanh: ~0.012$/chương cho flash, ~0.04$/chương cho 2.5 pro
  const estCost = useMemo(() => {
    const model = aiModels.find((m) => m.id === extractModel);
    const perCh = (model?.pricePer1kIn ?? 0.001) * 8 + (model?.pricePer1kOut ?? 0.002) * 2;
    const tpls = preset.templates.length || 1;
    const factor = mode === "combined_json" ? 1 : tpls * 0.8;
    return chapters * perCh * factor;
  }, [extractModel, preset.templates.length, mode, chapters]);

  const overBudget = estCost > budget;

  if (!story) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10 text-center text-sm text-muted-foreground">
        Không tìm thấy truyện "{slug}". <Link to="/admin/ai/new" className="text-primary underline">Chọn lại</Link>
      </div>
    );
  }

  const handleLaunch = () => {
    // Mock: trong bản thật sẽ tạo flow trong store rồi navigate kèm flowId.
    // Hiện tại điều hướng thẳng sang Console của truyện để xem tiến độ.
    navigate({ to: "/admin/ai/$slug", params: { slug } });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-6 py-6">
      <Stepper current={2} />

      {/* Story header */}
      <div className="flex items-center gap-3 rounded-lg border border-border bg-panel/40 p-3">
        {story.cover ? (
          <img src={story.cover} className="size-14 rounded object-cover" />
        ) : (
          <div className="grid size-14 place-items-center rounded bg-background">
            <BookOpen className="size-5 text-muted-foreground" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Tạo luồng AI · bước 2/2
          </div>
          <div className="truncate font-display text-[15px] font-semibold">{story.title}</div>
          <div className="font-mono text-[10.5px] text-muted-foreground">
            {story.totalChapters.toLocaleString()} chương · slug {story.slug}
          </div>
        </div>
        <Link
          to="/admin/ai/new"
          className="rounded border border-border px-2 py-1 text-[11px] text-muted-foreground hover:bg-background"
        >
          Đổi truyện
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* LEFT: config */}
        <div className="space-y-4 lg:col-span-2">
          {/* Name */}
          <Section icon={Sparkles} title="Tên luồng" subtitle="Đặt tên dễ nhận biết khi xem ở bảng giám sát.">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Enrichment ch ${from}-${to} · ${preset.label}`}
              className="w-full rounded border border-border bg-background px-3 py-2 text-[13px] outline-none focus:border-primary/60"
            />
          </Section>

          {/* Range */}
          <Section icon={Layers} title="Phạm vi chương" subtitle="Chọn khoảng chương muốn enrich.">
            <div className="grid grid-cols-2 gap-3">
              <Num label="Từ chương" value={from} min={1} max={story.totalChapters} onChange={setFrom} />
              <Num label="Đến chương" value={to} min={from} max={story.totalChapters} onChange={setTo} />
            </div>
            <div className="mt-2 text-[11px] text-muted-foreground">
              Tổng <b className="font-mono text-foreground">{chapters}</b> chương sẽ chạy.
            </div>
          </Section>

          {/* Preset */}
          <Section icon={Settings2} title="Quy trình (preset)" subtitle="Chọn bộ template + chế độ thực thi.">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              {workflowPresets.map((p) => {
                const active = p.id === presetId;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      setPresetId(p.id);
                      if (p.id !== "preset_custom") {
                        setMode(p.executionMode);
                        setGapFill(p.gapFill);
                      }
                    }}
                    className={`rounded-lg border p-3 text-left transition ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background/40 hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="text-[12.5px] font-semibold">{p.label}</div>
                      {active && <CheckCircle2 className="size-3.5 text-primary" />}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[10.5px] text-muted-foreground">{p.description}</div>
                    <div className="mt-1 font-mono text-[9.5px] text-muted-foreground">
                      {p.templates.length} template · {p.executionMode}
                      {p.gapFill ? " · gap-fill" : ""}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mode + gapFill */}
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-md border border-border bg-background/40 p-2">
              <div>
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                  Execution mode
                </div>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as ExecutionMode)}
                  className="mt-1 w-full rounded border border-border bg-background px-2 py-1 text-[12px]"
                >
                  <option value="combined_json">combined_json — 1 call/chương</option>
                  <option value="parallel">parallel — N call song song</option>
                  <option value="sequential">sequential — tuần tự</option>
                </select>
              </div>
              <div>
                <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                  Gap-fill round
                </div>
                <label className="mt-1 flex items-center gap-2 text-[12px]">
                  <input
                    type="checkbox"
                    checked={gapFill}
                    onChange={(e) => setGapFill(e.target.checked)}
                  />
                  Bù trường thiếu sau pass-1
                </label>
              </div>
            </div>
          </Section>

          {/* Models */}
          <Section icon={Cpu} title="Mô hình" subtitle="Chọn model cho trích xuất và verifier.">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <ModelSelect label="Trích xuất" value={extractModel} onChange={setExtractModel} />
              <ModelSelect label="Verifier (pass-2)" value={verifyModel} onChange={setVerifyModel} />
            </div>
          </Section>

          {/* Budget */}
          <Section icon={Sparkles} title="Ngân sách" subtitle="Trần chi phí cho luồng này.">
            <Num label="Trần USD" value={budget} step={0.1} min={0.1} max={50} onChange={setBudget} />
            <div className={`mt-2 text-[11px] ${overBudget ? "text-warning" : "text-muted-foreground"}`}>
              Ước lượng: <b className="font-mono">${estCost.toFixed(2)}</b> cho {chapters} chương
              {overBudget && " — vượt ngân sách, tăng trần hoặc giảm range."}
            </div>
          </Section>
        </div>

        {/* RIGHT: summary */}
        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
            <div className="font-mono text-[9.5px] uppercase tracking-wider text-primary">Tóm tắt luồng</div>
            <div className="mt-2 space-y-1.5 text-[12px]">
              <Row k="Truyện" v={story.title} />
              <Row k="Range" v={`ch ${from} → ${to} (${chapters})`} />
              <Row k="Preset" v={preset.label} />
              <Row k="Mode" v={mode} />
              <Row k="Gap-fill" v={gapFill ? "có" : "không"} />
              <Row k="Trích xuất" v={modelLabel(extractModel)} />
              <Row k="Verifier" v={modelLabel(verifyModel)} />
              <Row k="Trần ngân sách" v={`$${budget.toFixed(2)}`} />
              <Row k="Ước tính" v={`$${estCost.toFixed(2)}`} />
            </div>
          </div>

          <button
            onClick={handleLaunch}
            disabled={chapters <= 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <PlayCircle className="size-4" />
            Khởi chạy & theo dõi tiến độ
            <ArrowRight className="size-3.5" />
          </button>

          <div className="text-center text-[10.5px] text-muted-foreground">
            Sau khi bấm, bạn sẽ vào trang theo dõi tiến độ của luồng này.
          </div>

          <Link
            to="/admin/ai/new"
            className="block text-center text-[11.5px] text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="mr-1 inline size-3" /> Đổi truyện khác
          </Link>
        </aside>
      </div>
    </div>
  );
}

/* ─── helpers ─── */

function modelLabel(id: string) {
  return aiModels.find((m) => m.id === id)?.label ?? id;
}

function Section({
  icon: Icon, title, subtitle, children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-panel/40 p-4">
      <div className="mb-2 flex items-center gap-2">
        <Icon className="size-3.5 text-primary" />
        <div className="text-[13px] font-semibold">{title}</div>
      </div>
      {subtitle && <div className="mb-2 text-[11px] text-muted-foreground">{subtitle}</div>}
      {children}
    </div>
  );
}

function Num({
  label, value, min, max, step = 1, onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full rounded border border-border bg-background px-2 py-1.5 text-[13px] outline-none focus:border-primary/60"
      />
    </label>
  );
}

function ModelSelect({
  label, value, onChange,
}: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block rounded-md border border-border bg-background/40 p-2">
      <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded border border-border bg-background px-2 py-1 text-[12px]"
      >
        {aiModels.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label} · {m.speed} · ${m.pricePer1kIn}/${m.pricePer1kOut} per 1k
          </option>
        ))}
      </select>
      <div className="mt-1 text-[10px] text-muted-foreground">
        {aiModels.find((m) => m.id === value)?.good}
      </div>
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 text-[12px]">
      <span className="text-muted-foreground">{k}</span>
      <span className="truncate font-mono text-foreground">{v}</span>
    </div>
  );
}
