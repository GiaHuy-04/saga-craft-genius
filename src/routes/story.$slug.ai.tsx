import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  Bot,
  Brain,
  CheckCircle2,
  ChevronRight,
  Database,
  FileSearch,
  Gauge,
  GitBranch,
  Image as ImageIcon,
  Layers,
  Map as MapIcon,
  ScanSearch,
  Shield,
  Sparkles,
  Trash2,
  XCircle,
  Zap,
  ChevronDown,
} from "lucide-react";
import { getStory } from "@/data/stories";
import {
  pipelineStages,
  reviewItems,
  aiRuns,
  templates,
  dispositionBreakdown,
  dailyStats,
  trustScore,
  type ReviewItem,
} from "@/data/aiPipeline";

export const Route = createFileRoute("/story/$slug/ai")({
  component: AIHub,
});

const TABS = [
  { id: "pipeline", label: "Pipeline", icon: Activity },
  { id: "dashboard", label: "Trust & Stats", icon: Gauge },
  { id: "review", label: "Review Queue", icon: Shield },
  { id: "evidence", label: "Evidence", icon: FileSearch },
  { id: "templates", label: "Templates", icon: Layers },
  { id: "runs", label: "AI Runs", icon: Bot },
  { id: "visual", label: "Visual Profiles", icon: ImageIcon },
  { id: "qa", label: "Spoiler-safe Q&A", icon: Brain },
] as const;

type TabId = (typeof TABS)[number]["id"];

function AIHub() {
  const { slug } = Route.useParams();
  const story = getStory(slug);
  const [tab, setTab] = useState<TabId>("pipeline");
  const [maxChapter, setMaxChapter] = useState(story?.progress ?? 60);
  const [selected, setSelected] = useState<ReviewItem | null>(null);

  if (!story) return <div className="p-6">Không tìm thấy truyện.</div>;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left rail */}
      <aside className="w-60 shrink-0 overflow-y-auto border-r border-border bg-panel/40 px-3 py-4">
        <div className="px-2 pb-3">
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-destructive/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-destructive ring-1 ring-destructive/30">
              Admin
            </span>
            <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground">
              AI Intelligence
            </div>
          </div>
          <div className="mt-1 font-display text-base font-semibold">Hub</div>
        </div>
        <nav className="space-y-0.5">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[12px] transition ${
                  active
                    ? "bg-primary/15 text-primary"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                {t.label}
              </button>
            );
          })}
        </nav>

        {/* Admin actions */}
        <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-destructive">
            <Shield className="size-3" /> Admin actions
          </div>
          <div className="space-y-1.5">
            <AdminBtn
              icon={Zap}
              label="Run pipeline (full)"
              hint="Chạy 7 stage cho chương kế"
              tone="primary"
              onClick={() =>
                alert(
                  "Mock: enqueue full_enrichment cho ch." +
                    (maxChapter + 1) +
                    " — sẽ wire khi bật Cloud."
                )
              }
            />
            <AdminBtn
              icon={ScanSearch}
              label="Re-verify chương này"
              hint="Verifier Pass-2 only"
              onClick={() => alert("Mock: re-run verifier cho ch." + maxChapter)}
            />
            <AdminBtn
              icon={CheckCircle2}
              label="Approve all (low risk)"
              hint="Auto-approve item changeRisk=low"
              onClick={() => alert("Mock: approve toàn bộ pending low-risk.")}
            />
            <AdminBtn
              icon={Trash2}
              label="Reset · enrichment"
              hint="Xoá enrichment, giữ canonical IDs"
              tone="warn"
              onClick={() =>
                confirm("Reset enrichment? (giữ entities/locations/factions)") &&
                alert("Mock: reset basic done.")
              }
            />
            <AdminBtn
              icon={AlertTriangle}
              label="Reset · all"
              hint="Xoá toàn bộ collection AI"
              tone="danger"
              onClick={() =>
                confirm("Xoá TOÀN BỘ AI data? Source vẫn giữ.") &&
                alert("Mock: full reset done.")
              }
            />
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-border bg-background/50 p-3">
          <div className="mb-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>Spoiler scope</span>
            <span className="text-accent">ch {maxChapter}</span>
          </div>
          <input
            type="range"
            min={1}
            max={story.totalChapters}
            value={maxChapter}
            onChange={(e) => setMaxChapter(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="mt-1 text-[10px] text-muted-foreground">
            Mọi panel áp maxChapter — không lộ tình tiết sau.
          </div>
        </div>
      </aside>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-6 py-6">
          {tab === "pipeline" && <PipelinePanel maxChapter={maxChapter} />}
          {tab === "dashboard" && <DashboardPanel />}
          {tab === "review" && (
            <ReviewPanel maxChapter={maxChapter} onOpen={setSelected} />
          )}
          {tab === "evidence" && <EvidencePanel maxChapter={maxChapter} />}
          {tab === "templates" && <TemplatesPanel />}
          {tab === "runs" && <RunsPanel />}
          {tab === "visual" && <VisualPanel maxChapter={maxChapter} />}
          {tab === "qa" && <QAPanel maxChapter={maxChapter} story={story.title} />}
        </div>
      </div>

      {selected && (
        <ReviewDrawer item={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

/* ─────────────────────── Pipeline ─────────────────────── */

function PipelinePanel({ maxChapter }: { maxChapter: number }) {
  return (
    <div className="space-y-6">
      <Header
        title="Enrichment Pipeline"
        subtitle="Full-chapter · evidence-first · add-only · spoiler-safe — đúng theo AGENTS.md §6"
      />

      <div className="grid grid-cols-7 gap-2">
        {pipelineStages.map((s, i) => (
          <div
            key={s.key}
            className="relative rounded-lg border border-border bg-panel/60 p-3"
          >
            <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              Stage {i + 1}
            </div>
            <div className="mt-1 font-display text-sm font-semibold">{s.label}</div>
            <p className="mt-1.5 text-[10.5px] leading-snug text-muted-foreground">
              {s.desc}
            </p>
            <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2 font-mono text-[10px]">
              <span className="text-muted-foreground">in {s.in}</span>
              <span className="text-primary">→ {s.out}</span>
              {s.drop > 0 && <span className="text-destructive">−{s.drop}</span>}
            </div>
            {i < pipelineStages.length - 1 && (
              <ChevronRight className="absolute -right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/50" />
            )}
          </div>
        ))}
      </div>

      {/* Disposition fanout */}
      <div className="grid grid-cols-5 gap-3">
        {Object.entries(dispositionBreakdown).map(([k, v]) => {
          const meta = dispositionMeta(k);
          return (
            <div
              key={k}
              className={`rounded-lg border p-4 ${meta.bg}`}
            >
              <div className="flex items-center gap-2">
                <meta.Icon className="size-4" />
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {k.replace("_", " ")}
                </span>
              </div>
              <div className="mt-2 font-display text-2xl font-bold">{v}</div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">{meta.desc}</div>
            </div>
          );
        })}
      </div>

      {/* Sample chapter run */}
      <div className="rounded-lg border border-border bg-panel/60 p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="font-display text-sm font-semibold">
              Sample run · Chương {maxChapter}
            </div>
            <div className="text-[11px] text-muted-foreground">
              Audit trail lưu vào ai_debug_events theo storyId/runId/chapterNo/template/stage
            </div>
          </div>
          <button className="flex items-center gap-1.5 rounded-md bg-primary/15 px-3 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary/25">
            <Zap className="size-3.5" /> Re-run (force)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <CodeBlock
            title="Input → AI"
            code={`{
  "storyId": "pham-nhan-tu-tien",
  "chapter": { "chapterNo": ${maxChapter}, "sourceHash": "a1f3..." },
  "paragraphs": [ /* full chapter, 14 paragraphs */ ],
  "preflight": {
    "matchedEntities": ["han-lap", "mac-dai-phu"],
    "candidateCanonicalLinks": [
      { "surface": "vị sư huynh", "candidates": ["le-phi-vu"] }
    ]
  },
  "knownSummaries": { "entities": [...], "relationships": [...] },
  "enrichmentTemplate": { "templateType": "full_enrichment", "v": "1.4" },
  "instructionFlags": {
    "addOnlyMode": true,
    "doNotUseFutureKnowledge": true,
    "useFullChapterContext": true,
    "allowNullIdsWhenUnresolved": true
  }
}`}
          />
          <CodeBlock
            title="Output ← AI (validated)"
            code={`{
  "chapterNo": ${maxChapter},
  "entityFacts": [
    {
      "entityId": "han-lap",
      "fact": "đột phá Trúc Cơ Sơ Kỳ",
      "exactSourceText": "...thành công đột phá Trúc Cơ Sơ Kỳ.",
      "paragraphIndex": 6,
      "confidence": 0.96,
      "spoilerScope": { "visibleFromChapter": ${maxChapter} },
      "sourceSupportLevel": "direct",
      "valueLevel": "profile"
    }
  ],
  "qualityWarnings": []
}`}
          />
        </div>
      </div>

      {/* Rules */}
      <div className="grid grid-cols-3 gap-3">
        {[
          ["Add-only", "Không bao giờ overwrite approved data. Conflict → review_queue."],
          ["Evidence-first", "Mọi item phải có exactSourceText khớp paragraph thật."],
          ["Spoiler-safe", "API/UI luôn nhận maxChapter. Không hiển thị data > vị trí đọc."],
          ["Raw vs Aggregated", "entity_mentions ≠ entities. Reader đọc projection."],
          ["Field-level verify", "Verifier strip field thiếu evidence, giữ phần supported."],
          ["Story-agnostic", "Không hardcode tên truyện/môn phái trong policy/prompt."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-md border border-border bg-background/40 p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
              <CheckCircle2 className="size-3" /> {t}
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground">{d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────── Dashboard ─────────────────────── */

function DashboardPanel() {
  const max = Math.max(...dailyStats.map((d) => d.items));
  return (
    <div className="space-y-6">
      <Header title="Trust Score & Stats" subtitle="StoryStats + DailyStats projection (chapter-safe)." />

      <div className="grid grid-cols-4 gap-3">
        <Stat label="Trust score" value={`${(trustScore.overall * 100).toFixed(0)}%`} hint="Aggregate evidence confidence" />
        <Stat label="Chapters processed" value="67 / 2448" hint="sourceHash skip tự động" />
        <Stat label="Auto-published items" value="1,284" hint="Add-only, evidence-backed" />
        <Stat label="Pending review" value={String(reviewItems.filter((r) => r.status === "pending").length)} hint="High-impact / conflict" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-border bg-panel/60 p-5">
          <div className="mb-3 font-display text-sm font-semibold">Trust theo category</div>
          <div className="space-y-2.5">
            {Object.entries(trustScore.byCategory).map(([k, v]) => (
              <div key={k}>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span>{k}</span>
                  <span className="font-mono text-muted-foreground">
                    {(v * 100).toFixed(0)}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-background">
                  <div
                    className={`h-full ${
                      v >= 0.85 ? "bg-primary" : v >= 0.7 ? "bg-accent" : "bg-destructive"
                    }`}
                    style={{ width: `${v * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border bg-panel/60 p-5">
          <div className="mb-3 font-display text-sm font-semibold">Hoạt động 7 ngày</div>
          <div className="flex h-40 items-end gap-2">
            {dailyStats.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full flex-col-reverse">
                  <div
                    className="w-full rounded-t bg-primary/70"
                    style={{ height: `${(d.approved / max) * 130}px` }}
                    title={`${d.approved} approved`}
                  />
                  <div
                    className="w-full bg-destructive/70"
                    style={{ height: `${(d.review / max) * 130}px` }}
                    title={`${d.review} review`}
                  />
                </div>
                <div className="font-mono text-[10px] text-muted-foreground">{d.day}</div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-3 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-primary/70" />Approved</span>
            <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-destructive/70" />Review</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────── Review Queue ─────────────────────── */

function ReviewPanel({
  maxChapter,
  onOpen,
}: {
  maxChapter: number;
  onOpen: (i: ReviewItem) => void;
}) {
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const items = useMemo(
    () => reviewItems.filter((r) => r.chapterNo <= maxChapter && (filter === "all" || r.status === filter)),
    [filter, maxChapter],
  );

  return (
    <div className="space-y-4">
      <Header
        title="Review Queue"
        subtitle="Chỉ những quyết định máy không nên tự làm — high-impact, conflict, ambiguous canonical."
      />

      <div className="flex items-center gap-2">
        {(["pending", "approved", "rejected", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1 text-[11px] capitalize transition ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {f}
          </button>
        ))}
        <div className="ml-auto text-[11px] text-muted-foreground">{items.length} items</div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-[11.5px]">
          <thead className="bg-panel/60 text-left font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Type</th>
              <th className="px-3 py-2.5">Surface · Target</th>
              <th className="px-3 py-2.5">Ch</th>
              <th className="px-3 py-2.5">Reason</th>
              <th className="px-3 py-2.5">Conf · Risk</th>
              <th className="px-3 py-2.5">Disposition</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const meta = dispositionMeta(it.disposition);
              return (
                <tr
                  key={it.id}
                  className="cursor-pointer border-t border-border hover:bg-white/[0.03]"
                  onClick={() => onOpen(it)}
                >
                  <td className="px-3 py-2.5">
                    <span className="rounded bg-background px-1.5 py-0.5 font-mono text-[9.5px] uppercase">
                      {it.itemType}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-medium">{it.surfaceText}</div>
                    <div className="text-[10px] text-muted-foreground">→ {it.proposedTarget}</div>
                  </td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground">{it.chapterNo}</td>
                  <td className="px-3 py-2.5 text-muted-foreground">{it.reason.replace(/_/g, " ")}</td>
                  <td className="px-3 py-2.5 font-mono">
                    <div className="text-primary">{(it.verificationConfidence * 100).toFixed(0)}%</div>
                    <div className="text-[10px] text-destructive">
                      Δ{(it.changeRisk * 100).toFixed(0)}%
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`flex w-fit items-center gap-1 rounded px-2 py-0.5 text-[10px] ${meta.bg}`}
                    >
                      <meta.Icon className="size-3" />
                      {it.disposition.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReviewDrawer({ item, onClose }: { item: ReviewItem; onClose: () => void }) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60" onClick={onClose} />
      <aside className="fixed right-0 top-0 z-50 flex h-screen w-[520px] flex-col border-l border-border bg-panel shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              Review · {item.itemType}
            </div>
            <div className="font-display text-base font-semibold">{item.surfaceText}</div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <XCircle className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 text-[12px]">
          <Section title="Exact source text (evidence)">
            <div className="rounded-md border border-accent/30 bg-accent/5 p-3 font-serif italic leading-relaxed">
              "{item.exactSourceText}"
              <div className="mt-2 font-mono text-[9.5px] not-italic text-muted-foreground">
                ch {item.chapterNo} · paragraph #{item.paragraphIndex} · sourceSupport={item.sourceSupportLevel}
              </div>
            </div>
          </Section>

          <Section title="AI verdict">
            <div className="grid grid-cols-2 gap-2">
              <Metric label="Extraction" value={`${(item.extractionConfidence * 100).toFixed(0)}%`} good={item.extractionConfidence >= 0.8} />
              <Metric label="Verification" value={`${(item.verificationConfidence * 100).toFixed(0)}%`} good={item.verificationConfidence >= 0.8} />
              <Metric label="Hallucination risk" value={`${(item.hallucinationRisk * 100).toFixed(0)}%`} good={item.hallucinationRisk <= 0.3} />
              <Metric label="Change risk" value={`${(item.changeRisk * 100).toFixed(0)}%`} good={item.changeRisk <= 0.4} />
            </div>
            <div className="mt-2 flex gap-2 text-[10px]">
              <span className="rounded bg-background px-2 py-0.5 font-mono">verdict={item.verdict}</span>
              <span className="rounded bg-background px-2 py-0.5 font-mono">value={item.valueLevel}</span>
              <span className="rounded bg-background px-2 py-0.5 font-mono">evidence×{item.evidenceCount}</span>
            </div>
          </Section>

          <Section title="Proposed action">
            <code className="block rounded-md bg-background px-3 py-2 font-mono text-[10.5px] leading-relaxed">
              {item.proposedAction}
            </code>
          </Section>

          <Section title="Approve sẽ làm gì?">
            <p className="text-muted-foreground">{item.consequences}</p>
          </Section>

          <Section title="Reject = không quan trọng">
            <p className="text-muted-foreground">{item.rejectMeans}</p>
            <div className="mt-1.5 text-[10px] text-muted-foreground">
              Rejected vẫn lưu audit/evidence, không xoá. Không write canonical/profile/graph.
            </div>
          </Section>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-border bg-background/40 p-4">
          <button className="rounded-md bg-primary px-3 py-2 text-[11px] font-semibold text-primary-foreground hover:opacity-90">
            <CheckCircle2 className="mr-1 inline size-3.5" /> Approve
          </button>
          <button className="rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-[11px] font-semibold text-accent hover:bg-accent/20">
            <Sparkles className="mr-1 inline size-3.5" /> AI verify lại
          </button>
          <button className="rounded-md border border-border px-3 py-2 text-[11px] font-semibold text-muted-foreground hover:bg-destructive/15 hover:text-destructive">
            <Trash2 className="mr-1 inline size-3.5" /> Không quan trọng
          </button>
        </div>
      </aside>
    </>
  );
}

/* ─────────────────────── Evidence stream ─────────────────────── */

function EvidencePanel({ maxChapter }: { maxChapter: number }) {
  const items = reviewItems.filter((r) => r.chapterNo <= maxChapter);
  return (
    <div className="space-y-4">
      <Header
        title="Evidence stream (raw)"
        subtitle="entity_mentions / visual_mentions / romance_signals — không trộn vào canonical profile."
      />
      <div className="space-y-2.5">
        {items.map((it) => (
          <div key={it.id} className="rounded-md border border-border bg-panel/40 p-3.5 text-[12px]">
            <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
              <ScanSearch className="size-3" />
              <span className="text-accent">ch {it.chapterNo}</span>
              <span>·</span>
              <span>p#{it.paragraphIndex}</span>
              <span>·</span>
              <span>{it.itemType}</span>
              <span className="ml-auto text-primary">conf {(it.verificationConfidence * 100).toFixed(0)}%</span>
            </div>
            <div className="font-serif italic leading-relaxed">"{it.exactSourceText}"</div>
            <div className="mt-1.5 text-[10.5px] text-muted-foreground">
              → {it.proposedTarget} · spoilerScope.visibleFromChapter={it.chapterNo}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────── Templates ─────────────────────── */

function TemplatesPanel() {
  return (
    <div className="space-y-4">
      <Header
        title="Enrichment Templates"
        subtitle="Mỗi entity type có template định nghĩa fields cần extract. Version-controlled."
      />
      <div className="grid grid-cols-2 gap-3">
        {templates.map((t) => (
          <div key={t.id} className="rounded-lg border border-border bg-panel/60 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-display text-sm font-semibold">{t.type}</div>
                <div className="font-mono text-[10px] text-muted-foreground">v{t.version}</div>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  t.active ? "bg-primary/15 text-primary" : "bg-background text-muted-foreground"
                }`}
              >
                {t.active ? "active" : "draft"}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">{t.description}</p>
            <div className="mt-2.5 flex flex-wrap gap-1">
              {t.fields.map((f) => (
                <span key={f} className="rounded bg-background px-1.5 py-0.5 font-mono text-[9.5px]">
                  {f}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────── AI Runs ─────────────────────── */

function RunsPanel() {
  return (
    <div className="space-y-4">
      <Header
        title="AI Runs · Audit trail"
        subtitle="ai_runs + ai_debug_events — debug end-to-end. Reset không xoá audit."
      />
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-[11.5px]">
          <thead className="bg-panel/60 text-left font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Run</th>
              <th className="px-3 py-2.5">Ch</th>
              <th className="px-3 py-2.5">Template</th>
              <th className="px-3 py-2.5">Model</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Tokens</th>
              <th className="px-3 py-2.5">Items</th>
              <th className="px-3 py-2.5">Auto / Raw / Drop / Review</th>
            </tr>
          </thead>
          <tbody>
            {aiRuns.map((r) => (
              <tr key={r.id} className="border-t border-border hover:bg-white/[0.03]">
                <td className="px-3 py-2.5 font-mono text-muted-foreground">{r.id}</td>
                <td className="px-3 py-2.5 font-mono">{r.chapterNo}</td>
                <td className="px-3 py-2.5">{r.template}</td>
                <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">{r.model}</td>
                <td className="px-3 py-2.5">
                  <RunStatus status={r.status} attempts={r.attempts} />
                </td>
                <td className="px-3 py-2.5 font-mono text-[10.5px]">
                  <span className="text-muted-foreground">in </span>{r.tokensIn.toLocaleString()}
                  <br />
                  <span className="text-muted-foreground">out </span>{r.tokensOut.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 font-mono">{r.itemCount}</td>
                <td className="px-3 py-2.5 font-mono text-[10.5px]">
                  <span className="text-primary">{r.autoPublished}</span> /{" "}
                  <span className="text-accent">{r.rawOnly}</span> /{" "}
                  <span className="text-muted-foreground">{r.dropped}</span> /{" "}
                  <span className="text-destructive">{r.reviewed}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────── Visual Profiles ─────────────────────── */

function VisualPanel({ maxChapter }: { maxChapter: number }) {
  const stable = ["Tóc đen dài", "Khuôn mặt cương nghị", "Áo bào xanh", "Vóc người gầy"];
  const temporary = ["Vết máu trên trán (ch 95)", "Áo rách (ch 95)", "Ánh mắt giận dữ (ch 95)"];

  return (
    <div className="space-y-4">
      <Header
        title="Visual Intelligence"
        subtitle="Stable traits → canonical portrait · Temporary states → scene illustration only."
      />

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border border-border bg-panel/60 p-4">
          <div className="mb-2 font-display text-sm font-semibold">Stable traits (approved)</div>
          <div className="space-y-1.5">
            {stable.map((s) => (
              <div key={s} className="flex items-center gap-2 rounded bg-background/50 px-2 py-1.5 text-[11px]">
                <CheckCircle2 className="size-3 text-primary" /> {s}
              </div>
            ))}
          </div>
          <div className="mt-3 text-[10px] text-muted-foreground">
            → feed canonical portrait prompt (chapterRange.from=1)
          </div>
        </div>

        <div className="rounded-lg border border-border bg-panel/60 p-4">
          <div className="mb-2 font-display text-sm font-semibold">Temporary states</div>
          <div className="space-y-1.5">
            {temporary.map((s) => (
              <div key={s} className="flex items-center gap-2 rounded bg-background/50 px-2 py-1.5 text-[11px]">
                <AlertTriangle className="size-3 text-accent" /> {s}
              </div>
            ))}
          </div>
          <div className="mt-3 text-[10px] text-muted-foreground">
            → scene art only · KHÔNG vào visual_profile canonical
          </div>
        </div>

        <div className="rounded-lg border border-border bg-panel/60 p-4">
          <div className="mb-2 font-display text-sm font-semibold">Image jobs</div>
          {[
            { ch: "ch 1—59", type: "canonical", status: "approved" },
            { ch: "ch 60+", type: "canonical", status: "regenerating" },
            { ch: "ch 95", type: "scene", status: "queued" },
          ].map((j, i) => (
            <div key={i} className="mt-1.5 flex items-center justify-between rounded bg-background/50 px-2 py-1.5 text-[11px]">
              <span className="font-mono text-[10px] text-muted-foreground">{j.ch}</span>
              <span>{j.type}</span>
              <span className={
                j.status === "approved" ? "text-primary" : j.status === "queued" ? "text-muted-foreground" : "text-accent"
              }>{j.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-panel/40 p-4 text-[11.5px] text-muted-foreground">
        <strong className="text-foreground">Image prompt rule:</strong> custom Vietnamese prompt KHÔNG replace evidence — luôn combine với visual-profile JSON context (stable traits + spoiler scope ≤ ch {maxChapter}).
      </div>
    </div>
  );
}

/* ─────────────────────── Q&A ─────────────────────── */

function QAPanel({ maxChapter, story }: { maxChapter: number; story: string }) {
  const [q, setQ] = useState("Hàn Lập đã đột phá cảnh giới gì cho tới giờ?");
  return (
    <div className="space-y-4">
      <Header
        title="Spoiler-safe RAG Q&A"
        subtitle="Vector search trên evidence ≤ maxChapter. Answer kèm citations."
      />

      <div className="rounded-lg border border-border bg-panel/60 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Context: {story} · ch ≤ {maxChapter}
          </span>
          <span className="rounded bg-accent/15 px-2 py-0.5 text-[10px] text-accent">
            Spoiler-safe ON
          </span>
        </div>
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-[12px]"
          />
          <button className="rounded-md bg-primary px-4 py-2 text-[11px] font-semibold text-primary-foreground">
            Hỏi
          </button>
        </div>

        <div className="mt-4 rounded-md border border-border bg-background/50 p-3 text-[12px] leading-relaxed">
          <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase text-accent">
            <Sparkles className="size-3" /> Answer
          </div>
          <p>
            Tới chương {maxChapter}, Hàn Lập đã đột phá <strong>Trúc Cơ Sơ Kỳ</strong> tại Thần Thủ Cốc
            (chapter 60). Trước đó hắn ở Luyện Khí Đỉnh Phong sau khi Mặc Đại Phu truyền pháp quyết.
          </p>
          <div className="mt-3 space-y-1.5 border-t border-border pt-2">
            <div className="font-mono text-[9.5px] uppercase text-muted-foreground">Citations</div>
            {[
              { ch: 40, text: "Mặc Đại Phu truyền pháp quyết...", conf: 0.94 },
              { ch: 60, text: "...thành công đột phá Trúc Cơ Sơ Kỳ.", conf: 0.96 },
            ].map((c, i) => (
              <div key={i} className="rounded bg-panel/60 px-2 py-1.5 text-[10.5px]">
                <span className="font-mono text-accent">[ch {c.ch}]</span>{" "}
                <span className="italic">"{c.text}"</span>{" "}
                <span className="font-mono text-muted-foreground">({(c.conf * 100).toFixed(0)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-[11px]">
        {[
          ["Recap chương", "AI sinh recap chỉ từ evidence ≤ vị trí đọc."],
          ["Suggest context", "Khi mở chương mới, gợi ý nhân vật/địa điểm sắp xuất hiện đã biết."],
          ["Translate / glossary", "Chuẩn hoá tên Hán Việt, glossary tự build từ aliases."],
          ["Review summary", "AI viết review chấm điểm cốt truyện · nhân vật · văn phong."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-md border border-border bg-panel/40 p-3">
            <div className="font-display text-[12px] font-semibold">{t}</div>
            <div className="mt-1 text-muted-foreground">{d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────── Shared bits ─────────────────────── */

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="mt-0.5 text-[12px] text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-lg border border-border bg-panel/60 p-4">
      <div className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-[10.5px] text-muted-foreground">{hint}</div>
    </div>
  );
}

function Metric({ label, value, good }: { label: string; value: string; good: boolean }) {
  return (
    <div className="rounded-md border border-border bg-background/50 p-2">
      <div className="font-mono text-[9px] uppercase text-muted-foreground">{label}</div>
      <div className={`font-display text-base font-semibold ${good ? "text-primary" : "text-destructive"}`}>
        {value}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      {children}
    </div>
  );
}

function CodeBlock({ title, code }: { title: string; code: string }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-md border border-border bg-background/40">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
      >
        <span className="flex items-center gap-1.5">
          <Database className="size-3" /> {title}
        </span>
        <ChevronDown className={`size-3 transition ${open ? "rotate-0" : "-rotate-90"}`} />
      </button>
      {open && (
        <pre className="overflow-x-auto border-t border-border px-3 py-2.5 font-mono text-[10px] leading-relaxed text-foreground/80">
          {code}
        </pre>
      )}
    </div>
  );
}

function RunStatus({ status, attempts }: { status: string; attempts: number }) {
  const map: Record<string, { c: string; Icon: typeof CheckCircle2 }> = {
    ok: { c: "text-primary", Icon: CheckCircle2 },
    partial: { c: "text-accent", Icon: AlertTriangle },
    failed: { c: "text-destructive", Icon: XCircle },
    skipped: { c: "text-muted-foreground", Icon: GitBranch },
    running: { c: "text-accent", Icon: Activity },
  };
  const m = map[status] ?? map.ok;
  return (
    <span className={`flex items-center gap-1 ${m.c}`}>
      <m.Icon className="size-3.5" />
      <span className="text-[10.5px]">{status}</span>
      {attempts > 1 && (
        <span className="ml-1 rounded bg-background px-1 font-mono text-[9px] text-muted-foreground">
          ×{attempts}
        </span>
      )}
    </span>
  );
}

function dispositionMeta(k: string) {
  const map: Record<string, { Icon: typeof CheckCircle2; bg: string; desc: string }> = {
    auto_publish: { Icon: CheckCircle2, bg: "border-primary/30 bg-primary/10 text-primary", desc: "Confidence cao + low risk" },
    publish_with_label: { Icon: Sparkles, bg: "border-accent/30 bg-accent/10 text-accent", desc: "Hiện kèm label AI/context" },
    raw_only: { Icon: ScanSearch, bg: "border-border bg-panel/60 text-muted-foreground", desc: "Lưu raw, không vào canonical" },
    drop: { Icon: Trash2, bg: "border-border bg-background/50 text-muted-foreground", desc: "Low value · duplicate" },
    needs_human: { Icon: Shield, bg: "border-destructive/30 bg-destructive/10 text-destructive", desc: "High-impact · ambiguous" },
  };
  return map[k] ?? map.raw_only;
}

function AdminBtn({
  icon: Icon,
  label,
  hint,
  onClick,
  tone = "default",
}: {
  icon: typeof Zap;
  label: string;
  hint: string;
  onClick: () => void;
  tone?: "default" | "primary" | "warn" | "danger";
}) {
  const toneCls =
    tone === "primary"
      ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20"
      : tone === "warn"
        ? "border-accent/30 bg-accent/10 text-accent hover:bg-accent/20"
        : tone === "danger"
          ? "border-destructive/40 bg-destructive/15 text-destructive hover:bg-destructive/25"
          : "border-border bg-background/40 text-foreground hover:bg-white/5";
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-start gap-2 rounded-md border px-2 py-1.5 text-left text-[11px] transition ${toneCls}`}
    >
      <Icon className="mt-0.5 size-3.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="font-semibold leading-tight">{label}</div>
        <div className="mt-0.5 text-[9.5px] opacity-70 leading-tight">{hint}</div>
      </div>
    </button>
  );
}
