import { useMemo, useState } from "react";
import {
  Camera,
  Check,
  Download,
  ImageIcon,
  Loader2,
  Lock,
  Map as MapIcon,
  Network,
  Palette,
  RefreshCw,
  Shield,
  Sparkles,
  Users,
  Wand2,
  X,
} from "lucide-react";
import type { Character, Relation, Story } from "@/data/stories";

/* ─────────────────────────── Shared bits ─────────────────────────── */

function PanelTitle({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="grid size-9 place-items-center rounded-lg bg-primary/15 text-primary">
        <Icon className="size-4" />
      </div>
      <div>
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <p className="text-[12px] text-muted-foreground">{subtitle}</p>
      </div>
    </div>
  );
}

function Card({
  title,
  right,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-panel/60 p-4">
      <div className="mb-2.5 flex items-center justify-between">
        <div className="font-display text-[12.5px] font-semibold">{title}</div>
        {right}
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="mb-1 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        {hint && <span className="text-[10px] text-muted-foreground/70">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

function Pill({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-[10.5px] font-medium transition ${
        active
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-background/40 text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

const PORTRAIT_MODELS = [
  { id: "google/gemini-3-pro-image-preview", label: "Gemini 3 Pro Image — chất lượng cao" },
  { id: "google/gemini-3-flash-image-preview", label: "Gemini 3 Flash Image — nhanh" },
  { id: "google/gemini-2.5-flash-image", label: "Gemini 2.5 Flash (Nano Banana)" },
];

const STYLES = [
  "Tranh mực Á Đông",
  "Sơn dầu hiện thực",
  "Anime ánh sáng điện ảnh",
  "Concept art game",
  "Khắc gỗ cổ điển",
];

const ASPECTS = ["3:4 chân dung", "1:1 vuông", "16:9 cảnh", "9:16 dọc"];

/* ═══════════════════ 1. Sinh ảnh nhân vật ═══════════════════ */

export function GenCharacterPanel({
  story,
  maxChapter,
}: {
  story: Story;
  maxChapter: number;
}) {
  const [charId, setCharId] = useState(story.characters[0]?.id ?? "");
  const character = story.characters.find((c) => c.id === charId);
  const [model, setModel] = useState(PORTRAIT_MODELS[0].id);
  const [style, setStyle] = useState(STYLES[0]);
  const [aspect, setAspect] = useState(ASPECTS[0]);
  const [variants, setVariants] = useState(4);
  const [seed, setSeed] = useState(42);
  const [extra, setExtra] = useState("");
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [stableTraits, setStableTraits] = useState<string[]>([
    "Tóc đen dài",
    "Khuôn mặt cương nghị",
    "Áo bào xanh",
    "Vóc người gầy",
  ]);
  const [newTrait, setNewTrait] = useState("");

  const prompt = useMemo(() => {
    if (!character) return "";
    const lines = [
      `Chân dung "${character.name}" — ${character.role} · ${character.realm}`,
      `Cảnh giới gốc: ${character.spiritualRoot ?? "—"} · Pháp bảo: ${character.destinedArtifact ?? "—"}`,
      `Đặc điểm cố định: ${stableTraits.join(", ")}`,
      `Phong cách: ${style}. Tỉ lệ: ${aspect}.`,
      `Spoiler-safe ≤ chương ${maxChapter} (không thêm trạng thái sau ngưỡng này).`,
    ];
    if (extra.trim()) lines.push("Yêu cầu thêm: " + extra.trim());
    return lines.join("\n");
  }, [character, stableTraits, style, aspect, maxChapter, extra]);

  async function generate() {
    if (!character) return;
    setBusy(true);
    setResults([]);
    await new Promise((r) => setTimeout(r, 900));
    setResults(
      Array.from({ length: variants }).map(
        (_, i) =>
          `https://api.dicebear.com/9.x/adventurer/svg?seed=${character.name}-${seed + i}-${style}`,
      ),
    );
    setBusy(false);
  }

  if (!character) return <div className="text-muted-foreground">Truyện chưa có nhân vật.</div>;

  return (
    <div className="space-y-5">
      <PanelTitle
        icon={ImageIcon}
        title="Sinh ảnh nhân vật"
        subtitle="Chân dung nhân vật — không lộ tình tiết tương lai, tự động ghép đặc điểm từ hồ sơ."
      />

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        {/* Sidebar danh sách nhân vật */}
        <div className="space-y-3">
          <Card title="Chọn nhân vật">
            <div className="max-h-[420px] space-y-1 overflow-y-auto">
              {story.characters.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCharId(c.id)}
                  className={`flex w-full items-center gap-2 rounded-md border px-2 py-1.5 text-left text-[11.5px] transition ${
                    charId === c.id
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border bg-background/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {c.avatar ? (
                    <img src={c.avatar} alt="" className="size-6 rounded object-cover" />
                  ) : (
                    <div className="grid size-6 place-items-center rounded bg-primary/15 font-mono text-[9px] text-primary">
                      {c.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{c.name}</div>
                    <div className="truncate font-mono text-[9.5px] text-muted-foreground">
                      {c.realm}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card title="Đặc điểm cố định" right={<span className="font-mono text-[9px] text-muted-foreground">stable</span>}>
            <div className="space-y-1">
              {stableTraits.map((t) => (
                <div
                  key={t}
                  className="flex items-center justify-between rounded bg-background/50 px-2 py-1 text-[11px]"
                >
                  <span>{t}</span>
                  <button
                    onClick={() => setStableTraits(stableTraits.filter((x) => x !== t))}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-1.5">
              <input
                value={newTrait}
                onChange={(e) => setNewTrait(e.target.value)}
                placeholder="Thêm đặc điểm…"
                className="flex-1 rounded border border-border bg-background px-2 py-1 text-[11px]"
              />
              <button
                onClick={() => {
                  if (newTrait.trim()) {
                    setStableTraits([...stableTraits, newTrait.trim()]);
                    setNewTrait("");
                  }
                }}
                className="rounded bg-primary px-2 text-[11px] font-semibold text-primary-foreground"
              >
                +
              </button>
            </div>
          </Card>
        </div>

        {/* Main */}
        <div className="space-y-4">
          <Card title={`Cấu hình prompt — ${character.name}`}>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Mô hình sinh ảnh">
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]"
                >
                  {PORTRAIT_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Phong cách">
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]"
                >
                  {STYLES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Tỉ lệ khung">
                <div className="flex flex-wrap gap-1.5">
                  {ASPECTS.map((a) => (
                    <Pill key={a} active={aspect === a} onClick={() => setAspect(a)}>{a}</Pill>
                  ))}
                </div>
              </Field>
              <Field label="Số biến thể" hint={`${variants} ảnh`}>
                <input
                  type="range" min={1} max={8} value={variants}
                  onChange={(e) => setVariants(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </Field>
              <Field label="Seed">
                <div className="flex gap-1.5">
                  <input
                    type="number" value={seed}
                    onChange={(e) => setSeed(Number(e.target.value))}
                    className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]"
                  />
                  <button
                    onClick={() => setSeed(Math.floor(Math.random() * 1e6))}
                    className="rounded-md border border-border px-2 hover:bg-panel"
                    title="Random seed"
                  >
                    <RefreshCw className="size-3.5" />
                  </button>
                </div>
              </Field>
              <Field label="Yêu cầu bổ sung (optional)">
                <input
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  placeholder="VD: ánh sáng hoàng hôn, ngồi trên đỉnh núi…"
                  className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]"
                />
              </Field>
            </div>

            <div className="mt-3 rounded-md border border-accent/30 bg-accent/5 p-2.5 text-[10.5px] text-muted-foreground">
              <div className="mb-1 flex items-center gap-1.5 font-mono text-[9.5px] uppercase text-accent">
                <Lock className="size-3" /> Prompt cuối (đã ghép evidence + spoiler scope)
              </div>
              <pre className="whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed">{prompt}</pre>
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <button
                onClick={generate}
                disabled={busy}
                className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-primary-foreground disabled:opacity-60"
              >
                {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5" />}
                Sinh {variants} ảnh
              </button>
            </div>
          </Card>

          <Card
            title="Thư viện ảnh đã sinh"
            right={
              results.length > 0 && (
                <span className="font-mono text-[10px] text-muted-foreground">
                  {results.length} ảnh · seed {seed}
                </span>
              )
            }
          >
            {results.length === 0 ? (
              <div className="grid h-44 place-items-center text-[11.5px] text-muted-foreground">
                Chưa có ảnh — bấm "Sinh {variants} ảnh" để bắt đầu.
              </div>
            ) : (
              <>
                <div className="mb-2 text-[11px] text-muted-foreground">
                  Chọn ảnh ưng ý để đặt làm ảnh đại diện cho <b className="text-foreground">{character.name}</b>, hoặc lưu vào thư viện để dùng sau.
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {results.map((src, i) => {
                    const isPrimary = i === 0;
                    return (
                      <div key={i} className="group relative overflow-hidden rounded-md border border-border bg-background/40">
                        <img src={src} alt="" className="aspect-[3/4] w-full object-cover" />
                        {isPrimary && (
                          <span className="absolute left-1.5 top-1.5 rounded bg-primary px-1.5 py-0.5 font-mono text-[9px] font-semibold text-primary-foreground">
                            Ảnh đại diện
                          </span>
                        )}
                        <div className="absolute inset-x-0 bottom-0 flex translate-y-full flex-col gap-1 bg-background/95 p-1.5 text-[10.5px] backdrop-blur transition-transform group-hover:translate-y-0">
                          <button className="flex items-center justify-center gap-1 rounded bg-primary px-2 py-1 font-semibold text-primary-foreground hover:opacity-90">
                            <Check className="size-3" /> Đặt làm ảnh đại diện
                          </button>
                          <div className="flex gap-1">
                            <button className="flex-1 rounded border border-border px-1.5 py-1 text-muted-foreground hover:text-foreground" title="Lưu vào thư viện">
                              <ImageIcon className="mx-auto size-3" />
                            </button>
                            <button className="flex-1 rounded border border-border px-1.5 py-1 text-muted-foreground hover:text-foreground" title="Tải về">
                              <Download className="mx-auto size-3" />
                            </button>
                            <button className="flex-1 rounded border border-border px-1.5 py-1 text-muted-foreground hover:text-destructive" title="Xoá">
                              <X className="mx-auto size-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ 2. Sinh ảnh bản đồ ═══════════════════ */

const MAP_STYLES = [
  "Bản đồ giấy cổ",
  "Hand-drawn fantasy",
  "Top-down isometric",
  "Watercolor mục lục",
  "Tinh thể mực thuỷ mặc",
];

const MAP_PRESETS = [
  { id: "world", label: "Toàn thế giới", desc: "Châu lục, đại dương, biên giới các thế lực" },
  { id: "region", label: "Khu vực / châu", desc: "Tập trung 1 châu lục, chi tiết tông môn" },
  { id: "sect", label: "Bản đồ tông môn", desc: "Sơ đồ kiến trúc + cảnh quan nội bộ" },
  { id: "dungeon", label: "Bí cảnh / hầm", desc: "Lối đi, phòng, bẫy, tài nguyên" },
];

export function GenMapPanel({ story, maxChapter }: { story: Story; maxChapter: number }) {
  const [preset, setPreset] = useState(MAP_PRESETS[0].id);
  const [style, setStyle] = useState(MAP_STYLES[0]);
  const [model, setModel] = useState(PORTRAIT_MODELS[0].id);
  const [aspect, setAspect] = useState("16:9 cảnh");
  const [seed, setSeed] = useState(7);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [include, setInclude] = useState({
    sects: true, locations: true, routes: true, labels: true, compass: true, legend: true,
  });

  // collect locations from chapters
  const locations = useMemo(() => {
    const set = new Set<string>();
    story.chapters.forEach((ch) => ch.locations.forEach((l) => set.add(l)));
    return Array.from(set).slice(0, 20);
  }, [story]);

  async function generate() {
    setBusy(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 1100));
    setResult(`https://picsum.photos/seed/map-${seed}-${preset}/1280/720`);
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <PanelTitle
        icon={MapIcon}
        title="Sinh ảnh bản đồ"
        subtitle="Bản đồ thế giới / tông môn / bí cảnh — auto đánh dấu địa danh đã xuất hiện."
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title="Cấu hình bản đồ">
          <div className="grid gap-2 md:grid-cols-2">
            {MAP_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPreset(p.id)}
                className={`rounded-lg border p-3 text-left transition ${
                  preset === p.id
                    ? "border-primary bg-primary/10"
                    : "border-border bg-background/40 hover:border-primary/40"
                }`}
              >
                <div className="font-display text-[12.5px] font-semibold">{p.label}</div>
                <div className="mt-0.5 text-[10.5px] text-muted-foreground">{p.desc}</div>
              </button>
            ))}
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Field label="Mô hình sinh">
              <select value={model} onChange={(e) => setModel(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]">
                {PORTRAIT_MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
              </select>
            </Field>
            <Field label="Phong cách">
              <select value={style} onChange={(e) => setStyle(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]">
                {MAP_STYLES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Tỉ lệ khung">
              <div className="flex flex-wrap gap-1.5">
                {ASPECTS.map((a) => <Pill key={a} active={aspect === a} onClick={() => setAspect(a)}>{a}</Pill>)}
              </div>
            </Field>
            <Field label="Seed">
              <input type="number" value={seed} onChange={(e) => setSeed(Number(e.target.value))}
                className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]" />
            </Field>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Phần tử trên bản đồ
            </div>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries({
                sects: "Tông môn",
                locations: "Địa danh",
                routes: "Tuyến hành trình",
                labels: "Nhãn chữ",
                compass: "La bàn",
                legend: "Chú giải",
              }).map(([k, label]) => (
                <Pill
                  key={k}
                  active={(include as any)[k]}
                  onClick={() => setInclude({ ...include, [k]: !(include as any)[k] })}
                >
                  {label}
                </Pill>
              ))}
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={generate}
              disabled={busy}
              className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-primary-foreground disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
              Sinh bản đồ
            </button>
          </div>
        </Card>

        <Card title="Địa danh đã xuất hiện" right={<span className="font-mono text-[10px] text-muted-foreground">≤ ch {maxChapter}</span>}>
          <div className="max-h-72 space-y-1 overflow-y-auto">
            {locations.length === 0 && (
              <div className="text-[11px] text-muted-foreground">Chưa có địa danh nào trong evidence.</div>
            )}
            {locations.map((l) => (
              <div key={l} className="flex items-center justify-between rounded bg-background/50 px-2 py-1 text-[11px]">
                <span className="truncate">{l}</span>
                <span className="font-mono text-[9.5px] text-muted-foreground">
                  {story.chapters.filter((c) => c.locations.includes(l)).length} ch.
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card
        title="Kết quả bản đồ"
        right={result && <span className="font-mono text-[10px] text-muted-foreground">{preset} · seed {seed}</span>}
      >
        {!result ? (
          <div className="grid h-72 place-items-center rounded-md border border-dashed border-border text-[11.5px] text-muted-foreground">
            Chưa có bản đồ — chọn preset rồi bấm "Sinh bản đồ".
          </div>
        ) : (
          <div className="overflow-hidden rounded-md border border-border">
            <img src={result} alt="map" className="w-full" />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-panel/80 px-3 py-2">
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(include).filter(([, v]) => v).map(([k]) => (
                  <span key={k} className="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[9px] text-primary">{k}</span>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button className="rounded border border-border px-2 py-1 text-[11px] hover:bg-panel" title="Sinh lại với seed mới">
                  <RefreshCw className="mr-1 inline size-3" /> Sinh lại
                </button>
                <button className="rounded border border-border px-2 py-1 text-[11px] hover:bg-panel" title="Tải file PNG">
                  <Download className="mr-1 inline size-3" /> Tải về
                </button>
                <button className="rounded border border-border px-2 py-1 text-[11px] hover:bg-panel" title="Lưu vào thư viện ảnh">
                  <ImageIcon className="mr-1 inline size-3" /> Lưu thư viện
                </button>
                <button className="rounded bg-primary px-2 py-1 text-[11px] font-semibold text-primary-foreground" title="Dùng làm bản đồ hiển thị trên trang truyện">
                  <Check className="mr-1 inline size-3" /> Đặt làm bản đồ chính
                </button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

/* ═══════════════════ 3. Sinh quan hệ ═══════════════════ */

const REL_KINDS: Relation["kind"][] = ["master", "ally", "enemy", "rival", "lover", "fellow"];

const KIND_LABEL: Record<Relation["kind"], string> = {
  master: "Sư đồ",
  ally: "Đồng minh",
  enemy: "Tử địch",
  rival: "Đối thủ",
  lover: "Đạo lữ",
  fellow: "Bằng hữu",
};

const KIND_COLOR: Record<Relation["kind"], string> = {
  master: "bg-primary/15 text-primary",
  ally: "bg-emerald-500/15 text-emerald-400",
  enemy: "bg-destructive/15 text-destructive",
  rival: "bg-amber-500/15 text-amber-400",
  lover: "bg-pink-500/15 text-pink-400",
  fellow: "bg-blue-500/15 text-blue-400",
};

export function GenRelationsPanel({ story, maxChapter }: { story: Story; maxChapter: number }) {
  const [model, setModel] = useState("google/gemini-2.5-flash");
  const [confidence, setConfidence] = useState(0.7);
  const [scope, setScope] = useState<"all" | "selected">("all");
  const [selected, setSelected] = useState<string[]>(story.characters.slice(0, 4).map((c) => c.id));
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<(Relation & { conf: number; evidence: string })[]>([]);
  const [approved, setApproved] = useState<Relation[]>(story.relations);

  const charById = (id: string) => story.characters.find((c) => c.id === id);

  async function detect() {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 800));
    // mock new candidates
    const ids = scope === "selected" ? selected : story.characters.map((c) => c.id);
    const sample: (Relation & { conf: number; evidence: string })[] = [];
    for (let i = 0; i < ids.length - 1 && sample.length < 6; i++) {
      const kind = REL_KINDS[(i + 1) % REL_KINDS.length];
      sample.push({
        from: ids[i],
        to: ids[i + 1],
        kind,
        label: KIND_LABEL[kind],
        strength: kind === "enemy" ? -0.7 : 0.6,
        conf: Math.min(0.99, 0.6 + Math.random() * 0.4),
        evidence: `"...${charById(ids[i])?.name} cùng ${charById(ids[i + 1])?.name} đã có một đoạn..." (ch ${10 + i * 4})`,
      });
    }
    setDraft(sample.filter((d) => d.conf >= confidence));
    setBusy(false);
  }

  function approve(idx: number) {
    const d = draft[idx];
    setApproved([...approved, { from: d.from, to: d.to, kind: d.kind, label: d.label, strength: d.strength }]);
    setDraft(draft.filter((_, i) => i !== idx));
  }

  function reject(idx: number) {
    setDraft(draft.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-5">
      <PanelTitle
        icon={Network}
        title="Sinh & duyệt mối quan hệ"
        subtitle="AI đề xuất quan hệ mới từ evidence ≤ chương đang đọc — duyệt vào canonical."
      />

      <Card title="Cấu hình phát hiện">
        <div className="grid gap-3 md:grid-cols-4">
          <Field label="Mô hình">
            <select value={model} onChange={(e) => setModel(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px]">
              <option value="google/gemini-2.5-flash">Gemini 2.5 Flash (cân bằng)</option>
              <option value="google/gemini-2.5-pro">Gemini 2.5 Pro (mạnh)</option>
              <option value="openai/gpt-5-mini">GPT-5 Mini</option>
            </select>
          </Field>
          <Field label="Ngưỡng tin cậy" hint={`${(confidence * 100).toFixed(0)}%`}>
            <input type="range" min={0.5} max={0.95} step={0.05} value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))} className="w-full accent-primary" />
          </Field>
          <Field label="Phạm vi">
            <div className="flex gap-1.5">
              <Pill active={scope === "all"} onClick={() => setScope("all")}>Toàn bộ</Pill>
              <Pill active={scope === "selected"} onClick={() => setScope("selected")}>NV đã chọn</Pill>
            </div>
          </Field>
          <Field label="Chương ≤" hint={`evidence ≤ ${maxChapter}`}>
            <div className="flex h-[34px] items-center rounded-md border border-border bg-background px-2.5 font-mono text-[12px]">
              {maxChapter}
            </div>
          </Field>
        </div>

        {scope === "selected" && (
          <div className="mt-3">
            <div className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Chọn nhân vật trong phạm vi
            </div>
            <div className="flex flex-wrap gap-1.5">
              {story.characters.map((c) => (
                <Pill
                  key={c.id}
                  active={selected.includes(c.id)}
                  onClick={() =>
                    setSelected(
                      selected.includes(c.id)
                        ? selected.filter((x) => x !== c.id)
                        : [...selected, c.id],
                    )
                  }
                >
                  {c.name}
                </Pill>
              ))}
            </div>
          </div>
        )}

        <div className="mt-3 flex justify-end">
          <button onClick={detect} disabled={busy}
            className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-primary-foreground disabled:opacity-60">
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
            AI đề xuất quan hệ
          </button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={`Đề xuất chờ duyệt (${draft.length})`}
          right={<Shield className="size-3.5 text-accent" />}>
          {draft.length === 0 ? (
            <div className="grid h-40 place-items-center text-[11.5px] text-muted-foreground">
              Chưa có đề xuất — bấm "AI đề xuất quan hệ".
            </div>
          ) : (
            <div className="space-y-2">
              {draft.map((d, i) => (
                <div key={i} className="rounded-md border border-border bg-background/40 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{charById(d.from)?.name}</span>
                    <span className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] ${KIND_COLOR[d.kind]}`}>
                      {KIND_LABEL[d.kind]}
                    </span>
                    <span className="font-medium">{charById(d.to)?.name}</span>
                    <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                      tin cậy {(d.conf * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="mt-1.5 rounded bg-panel/60 px-2 py-1 font-mono text-[10.5px] italic text-muted-foreground">
                    {d.evidence}
                  </div>
                  <div className="mt-2 flex justify-end gap-1.5">
                    <button onClick={() => reject(i)}
                      className="rounded border border-border px-2 py-0.5 text-[10.5px] text-muted-foreground hover:text-destructive">
                      <X className="mr-1 inline size-3" />Từ chối
                    </button>
                    <button onClick={() => approve(i)}
                      className="rounded bg-primary px-2 py-0.5 text-[10.5px] font-semibold text-primary-foreground">
                      <Check className="mr-1 inline size-3" />Duyệt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title={`Quan hệ canonical (${approved.length})`}
          right={<Users className="size-3.5 text-primary" />}>
          <div className="max-h-[420px] space-y-1.5 overflow-y-auto">
            {approved.map((r, i) => (
              <div key={i} className="flex items-center gap-2 rounded bg-background/50 px-2 py-1.5 text-[11.5px]">
                <span className="flex-1 truncate">{charById(r.from)?.name}</span>
                <span className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] ${KIND_COLOR[r.kind]}`}>
                  {KIND_LABEL[r.kind]}
                </span>
                <span className="flex-1 truncate text-right">{charById(r.to)?.name}</span>
                <div className="ml-2 h-1 w-16 overflow-hidden rounded-full bg-background">
                  <div
                    className={`h-full ${r.strength >= 0 ? "bg-primary" : "bg-destructive"}`}
                    style={{ width: `${Math.abs(r.strength) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="rounded-lg border border-accent/30 bg-accent/5 p-3 text-[11px] text-muted-foreground">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase text-accent">
          <Palette className="size-3" /> Quy tắc
        </div>
        Quan hệ chỉ được ghi vào canonical sau khi duyệt. Mọi đề xuất kèm dẫn chứng (chương + đoạn trích), lưu vào audit log.
      </div>
    </div>
  );
}
