import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  Bot,
  Brain,
  CheckCircle2,
  ChevronRight,
  Coins,
  Cpu,
  FileSearch,
  FileUp,
  Gauge,
  Image as ImageIcon,
  Languages,
  Layers,
  Library,
  Map as MapIcon,
  Network,
  Pause,
  Play,
  Plus,
  Settings2,
  ScanSearch,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
  Zap,
  Workflow,
  Eye,
  Send,
  Wallet,
  RotateCcw,
  StopCircle,
  ChevronDown,
} from "lucide-react";
import { GenCharacterPanel, GenMapPanel, GenRelationsPanel } from "@/components/aiHub/GenPanels";
import { AuditLog } from "@/components/aiHub/AuditLog";
import { ReviewQueueV2 } from "@/components/aiHub/ReviewQueueV2";
import { FlowAlerts, GlobalLoopBanner } from "@/components/aiHub/FlowAlerts";
import { PolicyGateDiagram } from "@/components/aiHub/PolicyGateDiagram";
import { EnrichmentConsole } from "@/components/aiHub/EnrichmentConsole";
import { getStory } from "@/data/stories";
import {
  pipelineStages,
  reviewItems as seedReviewItems,
  aiRuns,
  templates,
  workflowPresets,
  dispositionBreakdown,
  dailyStats,
  trustScore,
  aiModels,
  aiFlows as seedFlows,
  tokenDaily,
  tokenByModel,
  tokenByTemplate,
  budget,
  getFlowBucket,
  getApprovalReason,
  type ReviewItem,
  type AIFlow,
  type FlowStep,
  type FlowBucket,
  type ExecutionMode,
  type TemplateGroup,
  type TemplateMeta,
} from "@/data/aiPipeline";

export const Route = createFileRoute("/admin/ai/$slug")({
  component: AIHub,
});

const TABS = [
  { id: "console", label: "Bảng điều khiển enrichment", icon: Sparkles, group: "Vận hành chính" },
  { id: "flows", label: "Luồng AI · chi tiết", icon: Workflow, group: "Vận hành chính" },
  { id: "review", label: "Hàng chờ duyệt · kết quả", icon: ShieldCheck, group: "Vận hành chính" },
  { id: "audit", label: "Nhật ký AI · debug", icon: FileSearch, group: "Vận hành chính" },
  { id: "overview", label: "Tổng quan", icon: Gauge, group: "Bảng số" },
  { id: "tokens", label: "Token & Chi phí", icon: Coins, group: "Bảng số" },
  { id: "templates", label: "Mẫu & Chính sách", icon: Layers, group: "Cấu hình" },
  { id: "models", label: "Mô hình AI", icon: Cpu, group: "Cấu hình" },
  { id: "gen-character", label: "Sinh ảnh nhân vật", icon: ImageIcon, group: "Sinh nội dung" },
  { id: "gen-map", label: "Sinh ảnh bản đồ", icon: MapIcon, group: "Sinh nội dung" },
  { id: "gen-relations", label: "Sinh quan hệ", icon: Network, group: "Sinh nội dung" },
  { id: "pipeline", label: "Sơ đồ pipeline", icon: Activity, group: "Tham khảo" },
  { id: "runs", label: "Lịch sử chạy", icon: Bot, group: "Tham khảo" },
  { id: "visual", label: "Hồ sơ hình ảnh", icon: ImageIcon, group: "Tham khảo" },
  { id: "qa", label: "Hỏi đáp AI", icon: Brain, group: "Tham khảo" },
] as const;


type TabId = (typeof TABS)[number]["id"];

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
  full_enrichment: "Combined JSON",
};

function AIHub() {
  const { slug } = Route.useParams();
  const story = getStory(slug);
  const [tab, setTab] = useState<TabId>("console");
  const [maxChapter, setMaxChapter] = useState(story?.progress ?? 60);
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>(seedReviewItems);
  const [flows, setFlows] = useState<AIFlow[]>(seedFlows);
  const [editingFlow, setEditingFlow] = useState<AIFlow | null>(null);
  const [defaultModel, setDefaultModel] = useState(aiModels[0].id);
  const [verifierModel, setVerifierModel] = useState(aiModels[1].id);
  const [imageModel, setImageModel] = useState("google/gemini-3-flash-image-preview");

  if (!story) return <div className="p-6">Không tìm thấy truyện.</div>;

  const pendingCount = reviews.filter((r) => r.status === "pending").length;
  const runningFlows = flows.filter((f) => f.status === "đang chạy").length;
  const pendingFlows = flows.filter((f) => getFlowBucket(f) === "awaiting_approval").length;

  /* ─── handlers ─── */
  const decideReview = (id: string, status: "approved" | "rejected") => {
    setReviews((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    setSelectedReview(null);
  };
  const setFlowStatus = (id: string, status: AIFlow["status"]) =>
    setFlows((fs) => fs.map((f) => (f.id === id ? { ...f, status } : f)));
  const approveFlow = (id: string, approval: AIFlow["approval"]) =>
    setFlows((fs) =>
      fs.map((f) =>
        f.id === id
          ? { ...f, approval, status: approval === "đã duyệt" ? "đang chạy" : f.status }
          : f,
      ),
    );

  return (
    <div className="flex h-full overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-panel/40">
        <div className="border-b border-border px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="rounded bg-destructive/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-destructive ring-1 ring-destructive/30">
              Quản trị viên
            </span>
          </div>
          <div className="mt-1.5 font-display text-base font-semibold">Trung tâm AI</div>
          <div className="text-[11px] text-muted-foreground">Điều phối · phê duyệt · giám sát</div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          {Object.entries(
            TABS.reduce<Record<string, typeof TABS[number][]>>((acc, t) => {
              (acc[t.group] ||= []).push(t);
              return acc;
            }, {}),
          ).map(([group, items]) => (
            <div key={group} className="mb-3">
              <div className="px-2 pb-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                {group}
              </div>
              {items.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                const badge =
                  t.id === "review" && pendingCount
                    ? pendingCount
                    : t.id === "flows" && pendingFlows
                      ? pendingFlows
                      : null;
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
                    <span className="flex-1">{t.label}</span>
                    {badge ? (
                      <span className="rounded-full bg-destructive/20 px-1.5 text-[10px] font-bold text-destructive">
                        {badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}



        </nav>

        {/* Spoiler scope */}
        <div className="border-t border-border p-3">
          <div className="mb-1 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>Phạm vi chống lộ</span>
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
            Mọi panel áp dụng — không hiện chi tiết sau chương này.
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-border bg-panel/30 px-6 py-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {story.title}
            </div>
            <div className="font-display text-lg font-semibold">
              {TABS.find((t) => t.id === tab)?.label}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Pill icon={Activity} label={`${runningFlows} luồng đang chạy`} tone="primary" />
            <Pill icon={ShieldCheck} label={`${pendingCount} chờ duyệt`} tone="warn" />
            <Pill icon={Wallet} label={`$${budget.spentUsd.toFixed(2)} / $${budget.monthlyUsd}`} tone="accent" />
            <button
              onClick={() => setEditingFlow(emptyFlow())}
              className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground hover:brightness-110"
            >
              <Plus className="size-3.5" /> Tạo luồng mới
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-6 py-6">
            {tab === "console" && (
              <EnrichmentConsole
                story={story}
                flows={flows}
                onSetStatus={setFlowStatus}
                onJumpToFlow={() => setTab("flows")}
              />
            )}
            {tab === "overview" && (
              <OverviewPanel
                onTab={setTab}
                pendingCount={pendingCount}
                runningFlows={runningFlows}
                pendingFlows={pendingFlows}
              />
            )}
            {tab === "tokens" && <TokenDashboard />}
            {tab === "flows" && (
              <FlowsPanel
                flows={flows}
                onEdit={setEditingFlow}
                onSetStatus={setFlowStatus}
                onApprove={approveFlow}
                onCreate={() => setEditingFlow(emptyFlow())}
                onOpenReview={() => setTab("review")}
              />
            )}
            {tab === "review" && (
              <ReviewQueueV2 reviews={reviews} onDecide={decideReview} />
            )}
            {tab === "audit" && <AuditLog storyId={story.slug} />}
            {tab === "models" && (
              <ModelsPanel
                defaultModel={defaultModel}
                verifierModel={verifierModel}
                imageModel={imageModel}
                onChange={(role, id) => {
                  if (role === "default") setDefaultModel(id);
                  if (role === "verifier") setVerifierModel(id);
                  if (role === "image") setImageModel(id);
                }}
              />
            )}
            {tab === "gen-character" && <GenCharacterPanel story={story} maxChapter={maxChapter} />}
            {tab === "gen-map" && <GenMapPanel story={story} maxChapter={maxChapter} />}
            {tab === "gen-relations" && <GenRelationsPanel story={story} maxChapter={maxChapter} />}
            {tab === "templates" && <TemplatesPanel />}
            {tab === "pipeline" && <PipelinePanel maxChapter={maxChapter} />}
            {tab === "runs" && <RunsPanel />}
            {tab === "visual" && <VisualPanel maxChapter={maxChapter} />}
            {tab === "qa" && <QAPanel maxChapter={maxChapter} story={story.title} />}
          </div>
        </div>
      </div>

      {selectedReview && (
        <ReviewDrawer
          item={selectedReview}
          onClose={() => setSelectedReview(null)}
          onDecide={decideReview}
        />
      )}
      {editingFlow && (
        <FlowBuilder
          flow={editingFlow}
          onClose={() => setEditingFlow(null)}
          onSave={(f) => {
            setFlows((fs) => {
              const exists = fs.some((x) => x.id === f.id);
              return exists ? fs.map((x) => (x.id === f.id ? f : x)) : [f, ...fs];
            });
            setEditingFlow(null);
          }}
        />
      )}
    </div>
  );
}

/* ═══════════════════ Overview ═══════════════════ */

function OverviewPanel({
  onTab,
  pendingCount,
  runningFlows,
  pendingFlows,
}: {
  onTab: (t: TabId) => void;
  pendingCount: number;
  runningFlows: number;
  pendingFlows: number;
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-3">
        <KPI
          icon={ShieldCheck}
          label="Cần phê duyệt"
          value={String(pendingCount)}
          hint="Item AI chưa đủ tự tin"
          tone="warn"
          onClick={() => onTab("review")}
        />
        <KPI
          icon={Workflow}
          label="Luồng đang chạy"
          value={String(runningFlows)}
          hint={`${pendingFlows} chờ duyệt khởi động`}
          tone="primary"
          onClick={() => onTab("flows")}
        />
        <KPI
          icon={Coins}
          label="Chi phí tháng này"
          value={`$${budget.spentUsd.toFixed(2)}`}
          hint={`Dự báo $${budget.forecastUsd} / hạn mức $${budget.monthlyUsd}`}
          tone="accent"
          onClick={() => onTab("tokens")}
        />
        <KPI
          icon={Gauge}
          label="Độ tin cậy AI"
          value={`${(trustScore.overall * 100).toFixed(0)}%`}
          hint="Tổng hợp từ evidence + verifier"
          tone="default"
        />
      </div>

      {/* Quick actions */}
      <div>
        <SectionTitle title="Thao tác nhanh" subtitle="Các nghiệp vụ admin hay dùng nhất." />
        <div className="grid grid-cols-3 gap-3">
          <QuickAction
            icon={Plus}
            title="Tạo luồng enrichment"
            desc="Quét chương mới, gọi AI extraction + verifier theo template."
            onClick={() => onTab("flows")}
          />
          <QuickAction
            icon={ShieldCheck}
            title={`Phê duyệt ${pendingCount} item`}
            desc="Duyệt thay đổi profile/quan hệ/visual rủi ro cao."
            onClick={() => onTab("review")}
            tone="warn"
          />
          <QuickAction
            icon={Cpu}
            title="Đổi mô hình AI"
            desc="Chọn model cho extraction, verifier, sinh ảnh."
            onClick={() => onTab("models")}
          />
          <QuickAction
            icon={ImageIcon}
            title="Sinh ảnh nhân vật"
            desc="Canonical portrait / scene illustration spoiler-safe."
            onClick={() => onTab("flows")}
          />
          <QuickAction
            icon={Brain}
            title="Hỏi đáp AI có dẫn chứng"
            desc="RAG spoiler-safe theo vị trí đọc hiện tại."
            onClick={() => onTab("qa")}
          />
          <QuickAction
            icon={Coins}
            title="Xem chi tiết token"
            desc="Theo ngày · model · template · luồng."
            onClick={() => onTab("tokens")}
            tone="accent"
          />
        </div>
      </div>

      {/* Trust + activity */}
      <div className="grid grid-cols-2 gap-4">
        <Card title="Độ tin cậy theo nhóm">
          <div className="space-y-2.5">
            {Object.entries(trustScore.byCategory).map(([k, v]) => (
              <div key={k}>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span>{k}</span>
                  <span className="font-mono text-muted-foreground">{(v * 100).toFixed(0)}%</span>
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
        </Card>
        <Card title="Hoạt động 7 ngày">
          <BarChart7d />
        </Card>
      </div>
    </div>
  );
}

/* ═══════════════════ Token Dashboard ═══════════════════ */

function TokenDashboard() {
  const totalIn = tokenDaily.reduce((s, d) => s + d.inK, 0);
  const totalOut = tokenDaily.reduce((s, d) => s + d.outK, 0);
  const totalCost = tokenDaily.reduce((s, d) => s + d.costUsd, 0);
  const maxK = Math.max(...tokenDaily.map((d) => d.inK + d.outK));
  const pctSpent = (budget.spentUsd / budget.monthlyUsd) * 100;
  const pctForecast = (budget.forecastUsd / budget.monthlyUsd) * 100;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-3">
        <KPI icon={Coins} label="Đã dùng" value={`$${budget.spentUsd.toFixed(2)}`} hint={`${pctSpent.toFixed(0)}% hạn mức tháng`} tone="accent" />
        <KPI icon={Activity} label="Dự báo cuối tháng" value={`$${budget.forecastUsd.toFixed(2)}`} hint={`Còn lại $${budget.remainingUsd.toFixed(2)}`} tone="primary" />
        <KPI icon={Send} label="Token vào" value={`${totalIn}K`} hint="7 ngày qua" />
        <KPI icon={Bot} label="Token ra" value={`${totalOut}K`} hint={`Tổng ${totalCost.toFixed(2)} USD`} />
      </div>

      <Card title="Hạn mức tháng (USD)">
        <div className="relative h-3 overflow-hidden rounded-full bg-background">
          <div
            className="absolute inset-y-0 left-0 bg-accent/40"
            style={{ width: `${Math.min(pctForecast, 100)}%` }}
          />
          <div
            className="absolute inset-y-0 left-0 bg-primary"
            style={{ width: `${Math.min(pctSpent, 100)}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[10.5px] text-muted-foreground">
          <span>Thực chi ${budget.spentUsd.toFixed(2)}</span>
          <span>Dự báo ${budget.forecastUsd.toFixed(2)}</span>
          <span>Hạn mức ${budget.monthlyUsd}</span>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card title="Token theo ngày">
          <div className="flex h-44 items-end gap-2">
            {tokenDaily.map((d) => {
              const total = d.inK + d.outK;
              return (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full flex-col-reverse" title={`In ${d.inK}K · Out ${d.outK}K · $${d.costUsd}`}>
                    <div
                      className="w-full rounded-t bg-primary/70"
                      style={{ height: `${(d.inK / maxK) * 140}px` }}
                    />
                    <div
                      className="w-full bg-accent/80"
                      style={{ height: `${(d.outK / maxK) * 140}px` }}
                    />
                  </div>
                  <div className="font-mono text-[10px] text-muted-foreground">{d.day}</div>
                  <div className="font-mono text-[9px] text-muted-foreground">${d.costUsd.toFixed(2)}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-3 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-primary/70" />In token</span>
            <span className="flex items-center gap-1"><span className="size-2 rounded-sm bg-accent/80" />Out token</span>
          </div>
        </Card>

        <Card title="Phân bổ theo mô hình">
          <div className="space-y-2">
            {tokenByModel.map((m) => (
              <div key={m.model}>
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="font-medium">{m.model}</span>
                  <span className="font-mono text-muted-foreground">${m.costUsd.toFixed(2)} · {(m.share * 100).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-background">
                  <div className="h-full bg-primary" style={{ width: `${m.share * 100}%` }} />
                </div>
                <div className="mt-0.5 font-mono text-[9.5px] text-muted-foreground">
                  in {m.inK}K · out {m.outK}K
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Chi phí theo mẫu trích xuất">
        <table className="w-full text-[11.5px]">
          <thead className="text-left font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="py-2">Template</th>
              <th className="py-2">Số lần gọi</th>
              <th className="py-2">Tổng chi phí</th>
              <th className="py-2">Trung bình / lần</th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {tokenByTemplate.map((t) => (
              <tr key={t.template} className="border-t border-border">
                <td className="py-2 font-medium">{t.template}</td>
                <td className="py-2 font-mono">{t.calls}</td>
                <td className="py-2 font-mono text-primary">${t.costUsd.toFixed(2)}</td>
                <td className="py-2 font-mono text-muted-foreground">${(t.costUsd / t.calls).toFixed(3)}</td>
                <td className="py-2">
                  <div className="h-1.5 overflow-hidden rounded-full bg-background">
                    <div className="h-full bg-accent" style={{ width: `${(t.costUsd / 2) * 100}%` }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

/* ═══════════════════ Flows ═══════════════════ */

function SemanticCard({
  icon: Icon,
  tone,
  title,
  body,
  action,
}: {
  icon: typeof Activity;
  tone: "primary" | "accent" | "warn";
  title: string;
  body: string;
  action?: { label: string; onClick: () => void };
}) {
  const toneCls =
    tone === "primary"
      ? "border-primary/30 bg-primary/5 text-primary"
      : tone === "accent"
        ? "border-accent/30 bg-accent/5 text-accent"
        : "border-destructive/30 bg-destructive/5 text-destructive";
  return (
    <div className={`rounded-lg border p-3 ${toneCls}`}>
      <div className="flex items-center gap-1.5 font-display text-[12px] font-semibold">
        <Icon className="size-3.5" /> {title}
      </div>
      <div className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{body}</div>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-2 text-[11px] font-semibold underline-offset-2 hover:underline"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

type FlowsPanelTab = FlowBucket | "all";

const FLOW_TABS: { id: FlowsPanelTab; label: string; hint: string }[] = [
  { id: "running", label: "Đang chạy", hint: "Worker đang xử lý hoặc đang đợi worker." },
  { id: "awaiting_approval", label: "Chờ admin duyệt", hint: "Flow tốn $$$, dùng model đắt hoặc ghi đè canonical — cần admin OK trước khi chạy." },
  { id: "paused", label: "Tạm dừng", hint: "Đã pause thủ công, bấm Tiếp tục để chạy lại từ chương đang dở." },
  { id: "failed", label: "Thất bại", hint: "Lỗi không tự phục hồi, cần xem log và chạy lại." },
  { id: "done", label: "Hoàn tất", hint: "Đã chạy xong. Item rủi ro (nếu có) đã đẩy vào Hàng đợi phê duyệt item." },
  { id: "draft", label: "Nháp", hint: "Đang soạn, chưa gửi chạy." },
  { id: "all", label: "Tất cả", hint: "Mọi flow bất kể trạng thái." },
];

function FlowsPanel({
  flows,
  onEdit,
  onSetStatus,
  onApprove,
  onCreate,
  onOpenReview,
}: {
  flows: AIFlow[];
  onEdit: (f: AIFlow) => void;
  onSetStatus: (id: string, s: AIFlow["status"]) => void;
  onApprove: (id: string, a: AIFlow["approval"]) => void;
  onCreate: () => void;
  onOpenReview: () => void;
}) {
  const [tab, setTab] = useState<FlowsPanelTab>("running");

  const counts = useMemo(() => {
    const c: Record<FlowsPanelTab, number> = {
      running: 0, awaiting_approval: 0, paused: 0, failed: 0, done: 0, draft: 0, all: flows.length,
    };
    flows.forEach((f) => { c[getFlowBucket(f)]++; });
    return c;
  }, [flows]);

  const list = flows.filter((f) => tab === "all" || getFlowBucket(f) === tab);
  const totalNeedsHuman = flows.reduce((s, f) => s + (f.needsHumanCount ?? 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionTitle
          title="Luồng AI · Bảng điều phối"
          subtitle="Trạng thái chạy ≠ phê duyệt flow ≠ phê duyệt từng item. 3 thứ tách bạch."
        />
        <button
          onClick={onCreate}
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground"
        >
          <Plus className="size-3.5" /> Luồng mới
        </button>
      </div>

      {/* Cheat sheet: 3 loại "duyệt" khác nhau */}
      <div className="grid gap-2 md:grid-cols-3">
        <SemanticCard
          icon={Activity}
          tone="primary"
          title="Trạng thái chạy"
          body="Flow đang chạy / tạm dừng / lỗi / xong. Điều khiển bằng Pause · Resume · Stop · Retry."
        />
        <SemanticCard
          icon={ShieldCheck}
          tone="accent"
          title="Cổng duyệt FLOW (admin)"
          body="Chỉ bật khi flow tốn $$$, model đắt, hoặc ghi đè canonical. Admin duyệt kế hoạch trước khi flow tốn tiền."
        />
        <SemanticCard
          icon={Shield}
          tone="warn"
          title={`Hàng đợi phê duyệt ITEM (${totalNeedsHuman})`}
          body="Từng mẩu dữ liệu AI không tự quyết được — mâu thuẫn, ambiguous, evidence yếu. Mở tab Phê duyệt để xử lý."
          action={totalNeedsHuman > 0 ? { label: "Mở hàng đợi →", onClick: onOpenReview } : undefined}
        />
      </div>

      {/* Global loop critical banner (Luật 7) */}
      <GlobalLoopBanner />

      {/* Live operations banner */}
      <LiveOpsBanner flows={flows} />

      {/* Tabs theo bucket */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
        {FLOW_TABS.map((t) => {
          const active = tab === t.id;
          const n = counts[t.id];
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              title={t.hint}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{t.label}</span>
              <span className={`rounded-full px-1.5 font-mono text-[9.5px] ${active ? "bg-primary-foreground/20" : "bg-background/60"}`}>
                {n}
              </span>
            </button>
          );
        })}
      </div>

      {list.length === 0 && (
        <div className="rounded-lg border border-dashed border-border bg-panel/40 p-6 text-center text-[12px] text-muted-foreground">
          Không có flow nào trong nhóm "{FLOW_TABS.find((t) => t.id === tab)?.label}".
        </div>
      )}

      <div className="space-y-3">
        {list.map((f) => {
          const bucket = getFlowBucket(f);
          const approvalReason = bucket === "awaiting_approval" ? getApprovalReason(f) : null;
          return (
          <div key={f.id} className={`rounded-lg border bg-panel/60 p-4 ${bucket === "awaiting_approval" ? "border-accent/50" : "border-border"}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <FlowStatusBadge status={f.status} />
                  {bucket === "awaiting_approval" && (
                    <span className="flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[10px] text-accent ring-1 ring-accent/30" title="Flow này cần admin duyệt trước khi chạy">
                      <ShieldCheck className="size-3" /> chờ admin duyệt flow
                    </span>
                  )}
                  {(f.needsHumanCount ?? 0) > 0 && (
                    <button
                      onClick={onOpenReview}
                      className="flex items-center gap-1 rounded-full bg-destructive/15 px-2 py-0.5 text-[10px] text-destructive ring-1 ring-destructive/30 hover:bg-destructive/25"
                      title="Số item flow này đã đẩy vào Hàng đợi phê duyệt người"
                    >
                      <Shield className="size-3" /> {f.needsHumanCount} item cần người
                    </button>
                  )}
                  <span className="font-mono text-[10px] text-muted-foreground">{f.id}</span>
                </div>
                <div className="mt-1.5 font-display text-base font-semibold">{f.name}</div>
                <div className="text-[11.5px] text-muted-foreground">{f.scope}</div>
                <div className="mt-1 text-[10.5px] text-muted-foreground">
                  Tạo bởi {f.createdBy} · {f.createdAt}
                </div>
                <div className="mt-2"><FlowAlerts flowId={f.id} /></div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {bucket === "awaiting_approval" && (
                  <>
                    <button
                      onClick={() => onApprove(f.id, "đã duyệt")}
                      className="rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground"
                      title="Admin duyệt kế hoạch, flow chuyển sang đang chạy"
                    >
                      <CheckCircle2 className="mr-1 inline size-3.5" /> Duyệt & chạy
                    </button>
                    <button
                      onClick={() => onApprove(f.id, "bị từ chối")}
                      className="rounded-md border border-destructive/40 bg-destructive/10 px-2.5 py-1.5 text-[11px] font-semibold text-destructive"
                    >
                      Từ chối
                    </button>
                  </>
                )}
                {bucket === "running" && (
                  <button
                    onClick={() => onSetStatus(f.id, "tạm dừng")}
                    className="rounded-md border border-border bg-background/60 px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/5"
                  >
                    <Pause className="mr-1 inline size-3.5" /> Tạm dừng
                  </button>
                )}
                {bucket === "paused" && (
                  <button
                    onClick={() => onSetStatus(f.id, "đang chạy")}
                    className="rounded-md bg-primary/15 px-2.5 py-1.5 text-[11px] font-semibold text-primary"
                  >
                    <Play className="mr-1 inline size-3.5" /> Tiếp tục
                  </button>
                )}
                {bucket === "failed" && (
                  <button
                    onClick={() => onSetStatus(f.id, "đang chạy")}
                    className="rounded-md bg-accent/15 px-2.5 py-1.5 text-[11px] font-semibold text-accent"
                  >
                    <RotateCcw className="mr-1 inline size-3.5" /> Chạy lại
                  </button>
                )}
                {(bucket === "running" || bucket === "paused") && (
                  <button
                    onClick={() => onSetStatus(f.id, "hoàn tất")}
                    className="rounded-md border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground hover:text-destructive"
                  >
                    <StopCircle className="mr-1 inline size-3.5" /> Dừng
                  </button>
                )}
                <button
                  onClick={() => onEdit(f)}
                  className="rounded-md border border-border bg-background/60 px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/5"
                >
                  <Settings2 className="mr-1 inline size-3.5" /> Sửa
                </button>
              </div>
            </div>

            {/* Lý do cần duyệt (chỉ khi awaiting_approval) */}
            {approvalReason && (
              <div className="mt-3 flex items-start gap-2 rounded-md border border-accent/40 bg-accent/10 p-2.5 text-[11px]">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-accent" />
                <div>
                  <div className="font-display font-semibold text-accent">Lý do cần duyệt: {approvalReason.label}</div>
                  <div className="text-muted-foreground">{approvalReason.detail}</div>
                </div>
              </div>
            )}

            {/* Steps */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {f.steps.map((s, i) => {
                const isCurrent =
                  f.status === "đang chạy" && f.currentStep === s.kind;
                return (
                  <div key={i} className="flex items-center gap-1.5">
                    <div
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] ${
                        isCurrent
                          ? "border-primary bg-primary/15 text-primary ring-2 ring-primary/30"
                          : "border-border bg-background/40"
                      }`}
                    >
                      <FlowStepIcon kind={s.kind} />
                      <span>{s.label}</span>
                      {isCurrent && (
                        <span className="ml-1 inline-block size-1.5 animate-pulse rounded-full bg-primary" />
                      )}
                      {s.model && (
                        <span className="ml-1 rounded bg-primary/15 px-1.5 font-mono text-[9px] text-primary">
                          {modelShort(s.model)}
                        </span>
                      )}
                    </div>
                    {i < f.steps.length - 1 && (
                      <ChevronRight className="size-3 text-muted-foreground/60" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Execution mode + gap-fill badges */}
            {(f.executionMode || f.gapFill) && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                {f.executionMode && (
                  <span className="rounded border border-accent/40 bg-accent/10 px-1.5 py-0.5 font-mono text-accent">
                    mode: {f.executionMode}
                  </span>
                )}
                {f.gapFill && (
                  <span className="rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-primary">
                    gap-fill · round {f.gapFillRound ?? 0}
                  </span>
                )}
                {f.presetId && (
                  <span className="rounded border border-border bg-background/40 px-1.5 py-0.5 font-mono text-muted-foreground">
                    preset: {f.presetId.replace("preset_", "")}
                  </span>
                )}
              </div>
            )}

            {/* Per-template live progress */}
            {f.templateProgress && f.templateProgress.length > 0 && (
              <div className="mt-3 rounded-md border border-border bg-background/40 p-2.5">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                  <span>Tiến độ {f.templateProgress.length} template</span>
                  <span>
                    {f.templateProgress.reduce((s, p) => s + p.done, 0)}/
                    {f.templateProgress.reduce((s, p) => s + p.total, 0)} chương·bucket
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 md:grid-cols-3">
                  {f.templateProgress.map((p) => {
                    const pct = p.total === 0 ? 0 : (p.done / p.total) * 100;
                    const color =
                      p.status === "failed"
                        ? "bg-destructive"
                        : p.status === "partial"
                          ? "bg-accent"
                          : p.status === "ok"
                            ? "bg-primary/60"
                            : p.status === "running"
                              ? "bg-primary"
                              : "bg-muted-foreground/30";
                    return (
                      <div key={p.template}>
                        <div className="flex items-center justify-between text-[10.5px]">
                          <span className="truncate font-display">
                            {TEMPLATE_LABEL[p.template] ?? p.template}
                          </span>
                          <span className="font-mono text-[9.5px] text-muted-foreground">
                            {p.done}/{p.total}
                            {p.missingFields ? ` · ${p.missingFields} miss` : ""}
                          </span>
                        </div>
                        <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-background">
                          <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Templates compact chips */}
            {f.templates && f.templates.length > 0 && !f.templateProgress?.length && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                <span className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                  Template ({f.templates.length})
                </span>
                {f.templates.map((t) => (
                  <span
                    key={t}
                    className={`rounded border px-1.5 py-0.5 font-mono ${
                      t === f.currentTemplate
                        ? "border-primary/50 bg-primary/10 text-primary"
                        : "border-border bg-background/40 text-muted-foreground"
                    }`}
                  >
                    {TEMPLATE_LABEL[t] ?? t}
                  </span>
                ))}
              </div>
            )}

            {/* Live operational status */}
            {f.status === "đang chạy" && f.currentChapter != null && (
              <div className="mt-3 grid grid-cols-4 gap-2 rounded-md border border-primary/30 bg-primary/5 p-2.5 text-[10.5px]">
                <LiveStat
                  label="Đang xử lý"
                  value={`Ch ${f.currentChapter}`}
                  sub={f.currentTemplate}
                  pulse
                />
                <LiveStat
                  label="Model hiện tại"
                  value={modelShort(f.currentModel || "")}
                  sub={f.currentStep ? `bước ${f.currentStep}` : ""}
                />
                <LiveStat
                  label="Đã enrich tới"
                  value={f.enrichedUpTo != null ? `Ch ${f.enrichedUpTo}` : "—"}
                  sub={f.chapterRange ? `vùng ${f.chapterRange.from}-${f.chapterRange.to}` : ""}
                />
                <LiveStat
                  label="ETA còn lại"
                  value={f.etaSec != null ? fmtEta(f.etaSec) : "—"}
                  sub={
                    f.throughputPerMin != null
                      ? `${f.throughputPerMin.toFixed(1)} ch/phút · ×${f.concurrency ?? 1}`
                      : ""
                  }
                />
              </div>
            )}

            {/* Last error */}
            {f.lastError && (
              <div className="mt-2 flex items-start gap-1.5 rounded-md border border-destructive/40 bg-destructive/10 p-2 text-[10.5px] text-destructive">
                <AlertTriangle className="mt-0.5 size-3 shrink-0" />
                <span>{f.lastError}</span>
              </div>
            )}

            {/* Progress + budget */}
            <div className="mt-3 grid grid-cols-2 gap-4 border-t border-border pt-3 text-[11px]">
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="text-muted-foreground">
                    Tiến độ: {f.chaptersDone}/{f.chaptersTotal} chương
                  </span>
                  <span className="font-mono">{(f.progress * 100).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-background">
                  <div className="h-full bg-primary" style={{ width: `${f.progress * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="text-muted-foreground">
                    Ngân sách: ${f.spentUsd.toFixed(2)} / ${f.budgetUsd.toFixed(2)}
                  </span>
                  <span className="font-mono">{((f.spentUsd / f.budgetUsd) * 100).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-background">
                  <div
                    className={`h-full ${
                      f.spentUsd / f.budgetUsd > 0.8 ? "bg-destructive" : "bg-accent"
                    }`}
                    style={{ width: `${Math.min((f.spentUsd / f.budgetUsd) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Chapter log */}
            {f.chapterLog && f.chapterLog.length > 0 && (
              <ChapterLogTable log={f.chapterLog} />
            )}
          </div>
          );
        })}
      </div>
    </div>
  );
}

function LiveStat({
  label,
  value,
  sub,
  pulse,
}: {
  label: string;
  value: string;
  sub?: string;
  pulse?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
        {pulse && <span className="inline-block size-1.5 animate-pulse rounded-full bg-primary" />}
        {label}
      </div>
      <div className="mt-0.5 font-display text-[12.5px] font-semibold text-foreground">{value || "—"}</div>
      {sub && <div className="font-mono text-[9.5px] text-muted-foreground">{sub}</div>}
    </div>
  );
}

function fmtEta(sec: number) {
  if (sec <= 0) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}p ${s}s` : `${s}s`;
}

const chapterStatusMeta: Record<
  string,
  { label: string; cls: string }
> = {
  running: { label: "Đang chạy", cls: "bg-primary/15 text-primary" },
  queued: { label: "Hàng đợi", cls: "bg-muted/40 text-muted-foreground" },
  ok: { label: "OK", cls: "bg-emerald-500/15 text-emerald-400" },
  partial: { label: "Một phần", cls: "bg-accent/15 text-accent" },
  failed: { label: "Lỗi", cls: "bg-destructive/15 text-destructive" },
  skipped: { label: "Bỏ qua", cls: "bg-muted/40 text-muted-foreground" },
};

function ChapterLogTable({ log }: { log: import("@/data/aiPipeline").ChapterRun[] }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mt-3 overflow-hidden rounded-md border border-border bg-background/40">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-3 py-2 text-left"
      >
        <span className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
          Nhật ký chương · {log.length} dòng
        </span>
        <ChevronDown
          className={`size-3.5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <table className="w-full text-[11px]">
          <thead className="border-y border-border bg-panel/40 text-left font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-1.5">Ch</th>
              <th className="px-3 py-1.5">Tên</th>
              <th className="px-3 py-1.5">Template</th>
              <th className="px-3 py-1.5">Model</th>
              <th className="px-3 py-1.5">Trạng thái</th>
              <th className="px-3 py-1.5 text-right">Item</th>
              <th className="px-3 py-1.5 text-right">T.gian</th>
              <th className="px-3 py-1.5 text-right">Chi phí</th>
            </tr>
          </thead>
          <tbody>
            {log.map((c, i) => {
              const meta = chapterStatusMeta[c.status];
              return (
                <tr key={i} className="border-t border-border/60">
                  <td className="px-3 py-1.5 font-mono">{c.no}</td>
                  <td className="px-3 py-1.5 truncate max-w-[160px]">{c.title || "—"}</td>
                  <td className="px-3 py-1.5 font-mono text-[10px] text-muted-foreground">
                    {c.template || "—"}
                  </td>
                  <td className="px-3 py-1.5 font-mono text-[10px] text-muted-foreground">
                    {c.model ? modelShort(c.model) : "—"}
                  </td>
                  <td className="px-3 py-1.5">
                    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] ${meta.cls}`}>
                      {c.status === "running" && (
                        <span className="inline-block size-1.5 animate-pulse rounded-full bg-current" />
                      )}
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono text-muted-foreground">
                    {c.itemCount ?? "—"}
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono text-muted-foreground">
                    {c.durationMs ? `${(c.durationMs / 1000).toFixed(1)}s` : c.startedAt ? "…" : "—"}
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono text-accent">
                    {c.costUsd != null ? `$${c.costUsd.toFixed(3)}` : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ─── Live operations banner ─── */
function LiveOpsBanner({ flows }: { flows: AIFlow[] }) {
  const running = flows.filter((f) => f.status === "đang chạy");
  const totalChapters = running.reduce((s, f) => s + (f.chaptersTotal || 0), 0);
  const doneChapters = running.reduce((s, f) => s + (f.chaptersDone || 0), 0);
  const spent = running.reduce((s, f) => s + f.spentUsd, 0);

  if (running.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-panel/30 px-4 py-3 text-[11.5px] text-muted-foreground">
        Không có luồng nào đang chạy. Bấm "Luồng mới" hoặc duyệt luồng đang chờ.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-primary/30 bg-gradient-to-br from-primary/5 to-accent/5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block size-2 animate-pulse rounded-full bg-primary" />
          <span className="font-display text-[13px] font-semibold">
            Đang vận hành · {running.length} luồng · {doneChapters}/{totalChapters} chương
          </span>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          chi tiêu hiện tại ${spent.toFixed(2)}
        </span>
      </div>
      <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
        {running.map((f) => (
          <div
            key={f.id}
            className="rounded-md border border-border bg-background/60 p-2.5 text-[11px]"
          >
            <div className="truncate font-medium">{f.name}</div>
            <div className="mt-1 flex items-center gap-2 font-mono text-[10px] text-muted-foreground">
              <span className="rounded bg-primary/15 px-1.5 py-0.5 text-primary">
                Ch {f.currentChapter ?? "?"}
              </span>
              <span>·</span>
              <span>{f.currentStep ?? "—"}</span>
              <span>·</span>
              <span className="truncate">{modelShort(f.currentModel || "")}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
              <span>enrich tới Ch {f.enrichedUpTo ?? "—"}</span>
              <span className="font-mono">
                {f.etaSec != null ? `ETA ${fmtEta(f.etaSec)}` : ""}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Flow builder drawer ─── */
function FlowBuilder({
  flow,
  onClose,
  onSave,
}: {
  flow: AIFlow;
  onClose: () => void;
  onSave: (f: AIFlow) => void;
}) {
  const [draft, setDraft] = useState<AIFlow>(flow);
  const update = (patch: Partial<AIFlow>) => setDraft((d) => ({ ...d, ...patch }));

  const STEP_PRESETS: { kind: FlowStep["kind"]; label: string }[] = [
    { kind: "select_chapters", label: "Chọn chương" },
    { kind: "preflight", label: "Preflight DB" },
    { kind: "extract", label: "Trích xuất AI" },
    { kind: "verify", label: "Verifier Pass-2" },
    { kind: "resolve", label: "Resolver canonical" },
    { kind: "merge", label: "Merge add-only" },
    { kind: "policy", label: "Policy gate" },
    { kind: "image_job", label: "Sinh ảnh" },
    { kind: "notify", label: "Thông báo" },
  ];

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60" onClick={onClose} />
      <aside className="fixed right-0 top-0 z-50 flex h-screen w-[640px] flex-col border-l border-border bg-panel shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              {flow.id.startsWith("flow_new") ? "Tạo luồng mới" : "Sửa luồng"}
            </div>
            <div className="font-display text-base font-semibold">{draft.name || "Luồng chưa đặt tên"}</div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <XCircle className="size-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-[12px]">
          <Field label="Tên luồng">
            <input
              value={draft.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="VD: Enrichment chương 70-80"
              className="w-full rounded-md border border-border bg-background px-3 py-2"
            />
          </Field>
          <Field label="Phạm vi áp dụng" hint="Truyện · chương · template · entity được quét">
            <input
              value={draft.scope}
              onChange={(e) => update({ scope: e.target.value })}
              placeholder="VD: pham-nhan-tu-tien · ch 70-80 · template full_enrichment"
              className="w-full rounded-md border border-border bg-background px-3 py-2"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Chương từ">
              <input
                type="number"
                value={draft.chapterRange?.from ?? 1}
                onChange={(e) =>
                  update({
                    chapterRange: {
                      from: Number(e.target.value),
                      to: draft.chapterRange?.to ?? 1,
                    },
                  })
                }
                className="w-full rounded-md border border-border bg-background px-3 py-2"
              />
            </Field>
            <Field label="Chương đến">
              <input
                type="number"
                value={draft.chapterRange?.to ?? 1}
                onChange={(e) =>
                  update({
                    chapterRange: {
                      from: draft.chapterRange?.from ?? 1,
                      to: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-md border border-border bg-background px-3 py-2"
              />
            </Field>
          </div>

          {/* ── Workflow preset ── */}
          <Field
            label="Workflow preset"
            hint="Chọn preset → tự động set template + execution mode + gap-fill."
          >
            <div className="flex flex-wrap gap-1.5">
              {workflowPresets.map((p) => {
                const active = draft.presetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      update({
                        presetId: p.id,
                        templates: p.id === "preset_custom" ? draft.templates : p.templates,
                        executionMode: p.executionMode,
                        gapFill: p.gapFill,
                      })
                    }
                    className={`rounded-md border px-3 py-1.5 text-[11px] font-semibold ${
                      active
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-background/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            {draft.presetId && (
              <div className="mt-1.5 text-[10.5px] text-muted-foreground">
                {workflowPresets.find((p) => p.id === draft.presetId)?.description}
              </div>
            )}
          </Field>

          {/* ── Atomic templates grid (14) ── */}
          <Field
            label={`Atomic templates · ${draft.templates?.length ?? 0}/${templates.filter((t) => t.type !== "full_enrichment").length} đã chọn`}
            hint="Mỗi template = 1 bucket độc lập. Combined-JSON sẽ gộp các bucket đã chọn vào 1 prompt duy nhất."
          >
            <div className="space-y-2.5">
              {(["foundation", "world", "graph_map", "events", "identity"] as TemplateGroup[]).map(
                (group) => {
                  const groupTemplates = templates.filter(
                    (t) => t.group === group && t.type !== "full_enrichment",
                  );
                  if (groupTemplates.length === 0) return null;
                  const groupLabel: Record<TemplateGroup, string> = {
                    foundation: "Foundation · dữ liệu nền",
                    world: "World · thế giới + visual",
                    graph_map: "Graph & Map",
                    events: "Events · sự kiện",
                    identity: "Identity & Scenes",
                  };
                  return (
                    <div key={group}>
                      <div className="mb-1 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                        {groupLabel[group]}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {groupTemplates.map((t) => {
                          const active = draft.templates?.includes(t.type);
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => {
                                const cur = draft.templates ?? [];
                                update({
                                  templates: active
                                    ? cur.filter((x) => x !== t.type)
                                    : [...cur, t.type],
                                  presetId: "preset_custom",
                                });
                              }}
                              className={`flex items-start gap-2 rounded-md border p-2 text-left transition ${
                                active
                                  ? "border-primary/60 bg-primary/10"
                                  : "border-border bg-background/40 hover:border-primary/30"
                              }`}
                            >
                              <div
                                className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded ${
                                  active ? "bg-primary text-primary-foreground" : "border border-border"
                                }`}
                              >
                                {active && <CheckCircle2 className="size-3" />}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-display text-[12px] font-semibold">
                                    {TEMPLATE_LABEL[t.type] ?? t.type}
                                  </span>
                                  <span className="font-mono text-[9px] text-muted-foreground">
                                    ({t.type})
                                  </span>
                                </div>
                                <div className="text-[10.5px] leading-snug text-muted-foreground">
                                  {t.description}
                                </div>
                                {t.dependsOn && t.dependsOn.length > 0 && (
                                  <div className="mt-0.5 font-mono text-[9px] text-accent">
                                    ↳ phụ thuộc: {t.dependsOn.join(", ")}
                                  </div>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </Field>

          {/* ── Execution mode ── */}
          <Field
            label="Cách chạy template"
            hint="Combined-JSON tiết kiệm 60-70% token nhưng cần model mạnh; parallel/sequential ổn định hơn."
          >
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  {
                    id: "combined_json",
                    label: "Combined JSON",
                    desc: "1 prompt · trả tất cả bucket",
                    icon: Layers,
                  },
                  {
                    id: "parallel",
                    label: "Parallel",
                    desc: "N request song song / chương",
                    icon: Zap,
                  },
                  {
                    id: "sequential",
                    label: "Sequential",
                    desc: "Theo dependency, tuần tự",
                    icon: Workflow,
                  },
                ] as { id: ExecutionMode; label: string; desc: string; icon: typeof Layers }[]
              ).map((m) => {
                const active = (draft.executionMode ?? "parallel") === m.id;
                const Icon = m.icon;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => update({ executionMode: m.id })}
                    className={`rounded-md border p-2.5 text-left transition ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background/40 hover:border-primary/40"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Icon className={`size-3.5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="font-display text-[12px] font-semibold">{m.label}</span>
                    </div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground">{m.desc}</div>
                  </button>
                );
              })}
            </div>
          </Field>

          {/* ── Gap-fill round ── */}
          <Field
            label="Gap-fill round"
            hint="Sau lượt extract đầu, chạy thêm 1 vòng riêng cho item có trường thiếu (missingFields > 0)."
          >
            <label className="flex items-center gap-2 rounded-md border border-border bg-background/40 p-2.5">
              <input
                type="checkbox"
                checked={draft.gapFill ?? false}
                onChange={(e) => update({ gapFill: e.target.checked })}
                className="size-3.5 accent-primary"
              />
              <span className="text-[12px]">Bật gap-fill round bù trường thiếu</span>
              <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                +1 step · ước lượng +12% token
              </span>
            </label>
          </Field>


          <div className="grid grid-cols-2 gap-3">
            <Field label="Số chương song song" hint="Concurrency">
              <input
                type="number"
                min={1}
                max={8}
                value={draft.concurrency ?? 1}
                onChange={(e) => update({ concurrency: Number(e.target.value) })}
                className="w-full rounded-md border border-border bg-background px-3 py-2"
              />
            </Field>
            <Field label="Model mặc định cho luồng">
              <select
                value={draft.currentModel ?? ""}
                onChange={(e) => update({ currentModel: e.target.value })}
                className="w-full rounded-md border border-border bg-background px-2.5 py-2 text-[12px]"
              >
                <option value="">— dùng model ở từng bước —</option>
                {aiModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} · {m.provider}
                  </option>
                ))}
              </select>
            </Field>
          </div>



          <Field label="Các bước" hint="Bấm + để thêm. Có thể đổi model riêng cho extract/verify/image.">
            <div className="space-y-2">
              {draft.steps.map((s, i) => (
                <div key={i} className="flex items-center gap-2 rounded-md border border-border bg-background/40 p-2">
                  <FlowStepIcon kind={s.kind} />
                  <input
                    value={s.label}
                    onChange={(e) => {
                      const steps = [...draft.steps];
                      steps[i] = { ...s, label: e.target.value };
                      update({ steps });
                    }}
                    className="flex-1 rounded bg-transparent px-1 py-0.5"
                  />
                  {(s.kind === "extract" || s.kind === "verify" || s.kind === "image_job") && (
                    <select
                      value={s.model || ""}
                      onChange={(e) => {
                        const steps = [...draft.steps];
                        steps[i] = { ...s, model: e.target.value };
                        update({ steps });
                      }}
                      className="rounded border border-border bg-background px-2 py-1 text-[11px]"
                    >
                      <option value="">— chọn model —</option>
                      {aiModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    onClick={() => update({ steps: draft.steps.filter((_, j) => j !== i) })}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {STEP_PRESETS.map((p) => (
                <button
                  key={p.kind}
                  onClick={() =>
                    update({
                      steps: [...draft.steps, { kind: p.kind, label: p.label }],
                    })
                  }
                  className="flex items-center gap-1 rounded-full border border-border bg-background/40 px-2.5 py-1 text-[10.5px] hover:bg-white/5"
                >
                  <Plus className="size-3" />
                  {p.label}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Ngân sách (USD)">
              <input
                type="number"
                step="0.1"
                value={draft.budgetUsd}
                onChange={(e) => update({ budgetUsd: Number(e.target.value) })}
                className="w-full rounded-md border border-border bg-background px-3 py-2"
              />
            </Field>
            <Field label="Số chương dự kiến">
              <input
                type="number"
                value={draft.chaptersTotal}
                onChange={(e) => update({ chaptersTotal: Number(e.target.value) })}
                className="w-full rounded-md border border-border bg-background px-3 py-2"
              />
            </Field>
          </div>

          <div className="rounded-md border border-accent/30 bg-accent/5 p-3 text-[11px] text-muted-foreground">
            <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase text-accent">
              <Shield className="size-3" /> Quy tắc bắt buộc
            </div>
            Mọi luồng vẫn theo Add-only · Evidence-first · Spoiler-safe. Item rủi ro cao tự động đẩy vào hàng đợi phê duyệt — không tự ghi đè canonical.
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-border bg-background/40 p-4">
          <button
            onClick={() => onSave({ ...draft, status: "nháp", approval: "chờ duyệt" })}
            className="rounded-md border border-border px-3 py-2 text-[11px] font-semibold hover:bg-white/5"
          >
            Lưu nháp
          </button>
          <button
            onClick={() => onSave({ ...draft, status: "chờ duyệt", approval: "chờ duyệt" })}
            className="rounded-md border border-accent/40 bg-accent/15 px-3 py-2 text-[11px] font-semibold text-accent hover:bg-accent/25"
          >
            <Send className="mr-1 inline size-3.5" /> Gửi duyệt
          </button>
          <button
            onClick={() => onSave({ ...draft, status: "đang chạy", approval: "đã duyệt" })}
            className="rounded-md bg-primary px-3 py-2 text-[11px] font-semibold text-primary-foreground hover:brightness-110"
          >
            <Play className="mr-1 inline size-3.5" /> Duyệt & chạy ngay
          </button>
        </div>
      </aside>
    </>
  );
}

function emptyFlow(): AIFlow {
  return {
    id: "flow_new_" + Math.random().toString(36).slice(2, 6),
    name: "",
    scope: "",
    status: "nháp",
    approval: "chờ duyệt",
    createdBy: "admin@moonlight",
    createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    progress: 0,
    chaptersTotal: 0,
    chaptersDone: 0,
    steps: [
      { kind: "select_chapters", label: "Chọn chương" },
      { kind: "extract", label: "Trích xuất AI", model: aiModels[0].id },
      { kind: "verify", label: "Verifier Pass-2", model: aiModels[1].id },
      { kind: "policy", label: "Policy gate" },
    ],
    budgetUsd: 1,
    spentUsd: 0,
    templates: ["full_enrichment"],
    chapterLog: [],
    concurrency: 1,
  };
}

/* ═══════════════════ Review ═══════════════════ */

function ReviewPanel({
  items,
  maxChapter,
  onOpen,
  onDecide,
}: {
  items: ReviewItem[];
  maxChapter: number;
  onOpen: (i: ReviewItem) => void;
  onDecide: (id: string, s: "approved" | "rejected") => void;
}) {
  const [filter, setFilter] = useState<"chờ duyệt" | "đã duyệt" | "đã từ chối" | "tất cả">("chờ duyệt");
  const map = { "chờ duyệt": "pending", "đã duyệt": "approved", "đã từ chối": "rejected" } as const;
  const list = useMemo(
    () =>
      items.filter(
        (r) =>
          r.chapterNo <= maxChapter &&
          (filter === "tất cả" || r.status === (map as Record<string, string>)[filter]),
      ),
    [items, filter, maxChapter],
  );

  return (
    <div className="space-y-4">
      <SectionTitle
        title="Hàng đợi phê duyệt"
        subtitle="Item AI không tự tin / ảnh hưởng lớn — cần con người xác nhận trước khi vào canonical."
      />

      <div className="flex flex-wrap items-center gap-2">
        {(["chờ duyệt", "đã duyệt", "đã từ chối", "tất cả"] as const).map((f) => (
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
        <div className="ml-auto text-[11px] text-muted-foreground">{list.length} item</div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-[11.5px]">
          <thead className="bg-panel/60 text-left font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Loại</th>
              <th className="px-3 py-2.5">Nội dung · Đối tượng</th>
              <th className="px-3 py-2.5">Ch</th>
              <th className="px-3 py-2.5">Tin cậy</th>
              <th className="px-3 py-2.5">Rủi ro</th>
              <th className="px-3 py-2.5">Đề xuất</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {list.map((it) => {
              const meta = dispositionMeta(it.disposition);
              return (
                <tr key={it.id} className="border-t border-border hover:bg-white/[0.03]">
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
                  <td className="px-3 py-2.5 font-mono text-primary">
                    {(it.verificationConfidence * 100).toFixed(0)}%
                  </td>
                  <td className="px-3 py-2.5 font-mono text-destructive">
                    Δ{(it.changeRisk * 100).toFixed(0)}%
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`flex w-fit items-center gap-1 rounded px-2 py-0.5 text-[10px] ${meta.bg}`}>
                      <meta.Icon className="size-3" />
                      {dispositionVi(it.disposition)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center justify-end gap-1.5">
                      {it.status === "pending" ? (
                        <>
                          <button
                            onClick={() => onDecide(it.id, "approved")}
                            className="rounded bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground"
                          >
                            Duyệt
                          </button>
                          <button
                            onClick={() => onDecide(it.id, "rejected")}
                            className="rounded border border-destructive/40 bg-destructive/10 px-2 py-1 text-[10px] font-semibold text-destructive"
                          >
                            Từ chối
                          </button>
                        </>
                      ) : (
                        <span className={`text-[10px] font-semibold ${
                          it.status === "approved" ? "text-primary" : "text-muted-foreground"
                        }`}>
                          {it.status === "approved" ? "Đã duyệt" : "Đã từ chối"}
                        </span>
                      )}
                      <button
                        onClick={() => onOpen(it)}
                        className="rounded border border-border px-1.5 py-1 text-muted-foreground hover:text-foreground"
                        title="Xem dẫn chứng"
                      >
                        <Eye className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-[11px] text-muted-foreground">
                  Không có item nào ở trạng thái này.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReviewDrawer({
  item,
  onClose,
  onDecide,
}: {
  item: ReviewItem;
  onClose: () => void;
  onDecide: (id: string, s: "approved" | "rejected") => void;
}) {
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/60" onClick={onClose} />
      <aside className="fixed right-0 top-0 z-50 flex h-screen w-[560px] flex-col border-l border-border bg-panel shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              Phê duyệt · {item.itemType}
            </div>
            <div className="font-display text-base font-semibold">{item.surfaceText}</div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <XCircle className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 text-[12px]">
          <Block title="Dẫn chứng nguyên văn (evidence)">
            <div className="rounded-md border border-accent/30 bg-accent/5 p-3 font-serif italic leading-relaxed">
              "{item.exactSourceText}"
              <div className="mt-2 font-mono text-[9.5px] not-italic text-muted-foreground">
                ch {item.chapterNo} · đoạn #{item.paragraphIndex} · mức hỗ trợ: {item.sourceSupportLevel}
              </div>
            </div>
          </Block>
          <Block title="Đánh giá AI">
            <div className="grid grid-cols-2 gap-2">
              <Metric label="Trích xuất" value={`${(item.extractionConfidence * 100).toFixed(0)}%`} good={item.extractionConfidence >= 0.8} />
              <Metric label="Xác minh" value={`${(item.verificationConfidence * 100).toFixed(0)}%`} good={item.verificationConfidence >= 0.8} />
              <Metric label="Rủi ro bịa" value={`${(item.hallucinationRisk * 100).toFixed(0)}%`} good={item.hallucinationRisk <= 0.3} />
              <Metric label="Rủi ro thay đổi" value={`${(item.changeRisk * 100).toFixed(0)}%`} good={item.changeRisk <= 0.4} />
            </div>
          </Block>
          <Block title="Hành động đề xuất">
            <code className="block rounded-md bg-background px-3 py-2 font-mono text-[10.5px] leading-relaxed">
              {item.proposedAction}
            </code>
          </Block>
          <Block title="Nếu duyệt sẽ ảnh hưởng gì?">
            <p className="text-muted-foreground">{item.consequences}</p>
          </Block>
          <Block title="Nếu từ chối nghĩa là gì?">
            <p className="text-muted-foreground">{item.rejectMeans}</p>
            <div className="mt-1.5 text-[10px] text-muted-foreground">
              Item bị từ chối vẫn lưu audit/evidence — không xoá, không ghi vào canonical/profile/graph.
            </div>
          </Block>
        </div>
        <div className="grid grid-cols-3 gap-2 border-t border-border bg-background/40 p-4">
          <button
            onClick={() => onDecide(item.id, "approved")}
            className="rounded-md bg-primary px-3 py-2 text-[11px] font-semibold text-primary-foreground hover:brightness-110"
          >
            <CheckCircle2 className="mr-1 inline size-3.5" /> Duyệt
          </button>
          <button className="rounded-md border border-accent/40 bg-accent/10 px-3 py-2 text-[11px] font-semibold text-accent hover:bg-accent/20">
            <Sparkles className="mr-1 inline size-3.5" /> AI xác minh lại
          </button>
          <button
            onClick={() => onDecide(item.id, "rejected")}
            className="rounded-md border border-border px-3 py-2 text-[11px] font-semibold text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
          >
            <Trash2 className="mr-1 inline size-3.5" /> Từ chối
          </button>
        </div>
      </aside>
    </>
  );
}

/* ═══════════════════ Models ═══════════════════ */

function ModelsPanel({
  defaultModel,
  verifierModel,
  imageModel,
  onChange,
}: {
  defaultModel: string;
  verifierModel: string;
  imageModel: string;
  onChange: (role: "default" | "verifier" | "image", id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Mô hình AI"
        subtitle="Gán model cho từng vai trò. Có thể override ở cấp luồng."
      />

      <div className="grid grid-cols-3 gap-3">
        <RoleCard
          role="Mặc định (Extraction)"
          model={defaultModel}
          desc="Dùng cho stage trích xuất full chapter."
          onChange={(id) => onChange("default", id)}
        />
        <RoleCard
          role="Verifier Pass-2"
          model={verifierModel}
          desc="Soát lại item rủi ro cao — nên dùng model mạnh."
          onChange={(id) => onChange("verifier", id)}
        />
        <RoleCard
          role="Sinh ảnh"
          model={imageModel}
          desc="Canonical portrait + scene illustration."
          onChange={(id) => onChange("image", id)}
          imageOnly
        />
      </div>

      <SectionTitle title="Danh sách mô hình khả dụng" subtitle="Qua Lovable AI Gateway." />
      <div className="grid grid-cols-2 gap-3">
        {aiModels.map((m) => (
          <div
            key={m.id}
            className={`rounded-lg border p-4 ${
              m.recommended ? "border-primary/40 bg-primary/5" : "border-border bg-panel/60"
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-semibold">{m.label}</span>
                  {m.recommended && (
                    <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-primary">
                      Khuyên dùng
                    </span>
                  )}
                </div>
                <div className="font-mono text-[10px] text-muted-foreground">{m.id}</div>
              </div>
              <span className="rounded bg-background px-1.5 py-0.5 font-mono text-[9px] uppercase text-muted-foreground">
                {m.provider}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">{m.good}</p>
            <div className="mt-3 grid grid-cols-4 gap-2 text-[10.5px]">
              <Spec label="Tốc độ" value={m.speed} />
              <Spec label="Chất lượng" value={"★".repeat(m.quality)} />
              <Spec label="Context" value={`${m.contextK}K`} />
              <Spec label="Giá in/out" value={`$${m.pricePer1kIn}/$${m.pricePer1kOut} per 1K`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RoleCard({
  role,
  model,
  desc,
  onChange,
  imageOnly,
}: {
  role: string;
  model: string;
  desc: string;
  onChange: (id: string) => void;
  imageOnly?: boolean;
}) {
  const options = imageOnly
    ? [
        { id: "google/gemini-3-flash-image-preview", label: "Gemini 3 Flash Image (nhanh)" },
        { id: "google/gemini-3-pro-image-preview", label: "Gemini 3 Pro Image (chất lượng)" },
        { id: "google/gemini-2.5-flash-image", label: "Gemini 2.5 Flash Image (Nano Banana)" },
      ]
    : aiModels.map((m) => ({ id: m.id, label: m.label }));
  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
      <div className="font-mono text-[9.5px] uppercase tracking-wider text-primary">{role}</div>
      <div className="mt-1 text-[11px] text-muted-foreground">{desc}</div>
      <select
        value={model}
        onChange={(e) => onChange(e.target.value)}
        className="mt-3 w-full rounded-md border border-border bg-background px-3 py-2 text-[12px]"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ═══════════════════ Templates ═══════════════════ */
function TemplatesPanel() {
  return (
    <div className="space-y-4">
      <SectionTitle
        title="Mẫu & Chính sách"
        subtitle="14 atomic template + 1 combined. Sơ đồ phân nhánh Policy Gate quyết định item nào auto vs cần người."
      />
      <PolicyGateDiagram />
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
                {t.active ? "đang dùng" : "nháp"}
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

/* ═══════════════════ Pipeline / Runs / Visual / QA (kept, Việt hoá nhẹ) ═══════════════════ */

function PipelinePanel({ maxChapter }: { maxChapter: number }) {
  return (
    <div className="space-y-6">
      <SectionTitle
        title="Sơ đồ pipeline 7 bước"
        subtitle="Full-chapter · evidence-first · add-only · spoiler-safe."
      />
      <div className="grid grid-cols-7 gap-2">
        {pipelineStages.map((s, i) => (
          <div key={s.key} className="relative rounded-lg border border-border bg-panel/60 p-3">
            <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
              Bước {i + 1}
            </div>
            <div className="mt-1 font-display text-sm font-semibold">{s.label}</div>
            <p className="mt-1.5 text-[10.5px] leading-snug text-muted-foreground">{s.desc}</p>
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

      <div className="grid grid-cols-5 gap-3">
        {Object.entries(dispositionBreakdown).map(([k, v]) => {
          const meta = dispositionMeta(k);
          return (
            <div key={k} className={`rounded-lg border p-4 ${meta.bg}`}>
              <div className="flex items-center gap-2">
                <meta.Icon className="size-4" />
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {dispositionVi(k)}
                </span>
              </div>
              <div className="mt-2 font-display text-2xl font-bold">{v}</div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">{meta.desc}</div>
            </div>
          );
        })}
      </div>

      <div className="text-[11px] text-muted-foreground">
        Đang xem mẫu chương {maxChapter}. Audit lưu vào ai_debug_events theo storyId/runId/chapterNo/template/stage.
      </div>
    </div>
  );
}

function RunsPanel() {
  return (
    <div className="space-y-4">
      <SectionTitle
        title="Lịch sử chạy AI"
        subtitle="ai_runs + ai_debug_events. Reset không xoá audit."
      />
      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-[11.5px]">
          <thead className="bg-panel/60 text-left font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Mã</th>
              <th className="px-3 py-2.5">Ch</th>
              <th className="px-3 py-2.5">Template</th>
              <th className="px-3 py-2.5">Mô hình</th>
              <th className="px-3 py-2.5">Trạng thái</th>
              <th className="px-3 py-2.5">Token</th>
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
                <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">{modelShort(r.model)}</td>
                <td className="px-3 py-2.5">
                  <RunStatusVi status={r.status} attempts={r.attempts} />
                </td>
                <td className="px-3 py-2.5 font-mono text-[10.5px]">
                  <span className="text-muted-foreground">in </span>{r.tokensIn.toLocaleString()}
                  <span className="text-muted-foreground"> · out </span>{r.tokensOut.toLocaleString()}
                </td>
                <td className="px-3 py-2.5 font-mono">{r.itemCount}</td>
                <td className="px-3 py-2.5 font-mono text-[10.5px]">
                  <span className="text-primary">{r.autoPublished}</span> /{" "}
                  <span className="text-muted-foreground">{r.rawOnly}</span> /{" "}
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

function VisualPanel({ maxChapter }: { maxChapter: number }) {
  const stable = ["Tóc đen dài", "Khuôn mặt cương nghị", "Áo bào xanh", "Vóc người gầy"];
  const temporary = ["Vết máu trên trán (ch 95)", "Áo rách (ch 95)", "Ánh mắt giận dữ (ch 95)"];
  return (
    <div className="space-y-4">
      <SectionTitle
        title="Hồ sơ hình ảnh"
        subtitle="Stable traits → portrait canonical · Temporary states → chỉ dùng cho scene art."
      />
      <div className="grid grid-cols-3 gap-4">
        <Card title="Đặc điểm cố định (đã duyệt)">
          <div className="space-y-1.5">
            {stable.map((s) => (
              <div key={s} className="flex items-center gap-2 rounded bg-background/50 px-2 py-1.5 text-[11px]">
                <CheckCircle2 className="size-3 text-primary" /> {s}
              </div>
            ))}
          </div>
          <div className="mt-3 text-[10px] text-muted-foreground">
            → đưa vào prompt portrait (chapterRange.from=1)
          </div>
        </Card>
        <Card title="Trạng thái tạm thời">
          <div className="space-y-1.5">
            {temporary.map((s) => (
              <div key={s} className="flex items-center gap-2 rounded bg-background/50 px-2 py-1.5 text-[11px]">
                <AlertTriangle className="size-3 text-accent" /> {s}
              </div>
            ))}
          </div>
          <div className="mt-3 text-[10px] text-muted-foreground">
            → chỉ scene art · KHÔNG ghi canonical
          </div>
        </Card>
        <Card title="Image jobs">
          {[
            { ch: "ch 1—59", type: "canonical", status: "đã duyệt" },
            { ch: "ch 60+", type: "canonical", status: "đang sinh lại" },
            { ch: "ch 95", type: "scene", status: "trong hàng đợi" },
          ].map((j, i) => (
            <div
              key={i}
              className="mt-1.5 flex items-center justify-between rounded bg-background/50 px-2 py-1.5 text-[11px]"
            >
              <span className="font-mono text-[10px] text-muted-foreground">{j.ch}</span>
              <span>{j.type}</span>
              <span className={
                j.status === "đã duyệt"
                  ? "text-primary"
                  : j.status === "trong hàng đợi"
                    ? "text-muted-foreground"
                    : "text-accent"
              }>{j.status}</span>
            </div>
          ))}
        </Card>
      </div>
      <div className="rounded-lg border border-border bg-panel/40 p-4 text-[11.5px] text-muted-foreground">
        <strong className="text-foreground">Quy tắc prompt ảnh:</strong> custom prompt KHÔNG thay thế evidence — luôn ghép với JSON visual-profile (stable traits + spoiler scope ≤ ch {maxChapter}).
      </div>
    </div>
  );
}

function QAPanel({ maxChapter, story }: { maxChapter: number; story: string }) {
  const [q, setQ] = useState("Hàn Lập đã đột phá cảnh giới gì cho tới giờ?");
  return (
    <div className="space-y-4">
      <SectionTitle
        title="Hỏi đáp AI có dẫn chứng"
        subtitle="RAG vector search trên evidence ≤ vị trí đọc. Trả lời kèm citations."
      />
      <Card title={`Ngữ cảnh: ${story} · ch ≤ ${maxChapter}`}>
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
            <Sparkles className="size-3" /> Trả lời
          </div>
          <p>
            Tới chương {maxChapter}, Hàn Lập đã đột phá <strong>Trúc Cơ Sơ Kỳ</strong> tại Thần Thủ Cốc
            (chương 60). Trước đó hắn ở Luyện Khí Đỉnh Phong sau khi Mặc Đại Phu truyền pháp quyết.
          </p>
          <div className="mt-3 space-y-1.5 border-t border-border pt-2">
            <div className="font-mono text-[9.5px] uppercase text-muted-foreground">Dẫn chứng</div>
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
      </Card>
    </div>
  );
}

/* ═══════════════════ Shared ═══════════════════ */

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-3">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <p className="text-[12px] text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-panel/60 p-5">
      <div className="mb-3 font-display text-sm font-semibold">{title}</div>
      {children}
    </div>
  );
}

function KPI({
  icon: Icon,
  label,
  value,
  hint,
  tone = "default",
  onClick,
}: {
  icon: typeof Coins;
  label: string;
  value: string;
  hint: string;
  tone?: "default" | "primary" | "warn" | "accent";
  onClick?: () => void;
}) {
  const cls =
    tone === "primary"
      ? "border-primary/30 bg-primary/5"
      : tone === "warn"
        ? "border-destructive/30 bg-destructive/5"
        : tone === "accent"
          ? "border-accent/30 bg-accent/5"
          : "border-border bg-panel/60";
  const iconCls =
    tone === "primary" ? "text-primary" : tone === "warn" ? "text-destructive" : tone === "accent" ? "text-accent" : "text-muted-foreground";
  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={`rounded-lg border p-4 text-left transition ${cls} ${onClick ? "hover:brightness-110" : ""}`}
    >
      <div className="flex items-center gap-2">
        <Icon className={`size-4 ${iconCls}`} />
        <span className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-1.5 font-display text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-[10.5px] text-muted-foreground">{hint}</div>
    </button>
  );
}

function QuickAction({
  icon: Icon,
  title,
  desc,
  onClick,
  tone = "default",
}: {
  icon: typeof Plus;
  title: string;
  desc: string;
  onClick: () => void;
  tone?: "default" | "warn" | "accent";
}) {
  const cls =
    tone === "warn"
      ? "border-destructive/30 hover:bg-destructive/10"
      : tone === "accent"
        ? "border-accent/30 hover:bg-accent/10"
        : "border-border hover:bg-white/5";
  return (
    <button
      onClick={onClick}
      className={`group rounded-lg border bg-panel/60 p-4 text-left transition ${cls}`}
    >
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-primary" />
        <span className="font-display text-[13px] font-semibold">{title}</span>
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground">{desc}</div>
    </button>
  );
}

function Pill({
  icon: Icon,
  label,
  tone = "default",
}: {
  icon: typeof Activity;
  label: string;
  tone?: "default" | "primary" | "warn" | "accent";
}) {
  const cls =
    tone === "primary"
      ? "bg-primary/15 text-primary ring-primary/30"
      : tone === "warn"
        ? "bg-destructive/15 text-destructive ring-destructive/30"
        : tone === "accent"
          ? "bg-accent/15 text-accent ring-accent/30"
          : "bg-background text-muted-foreground ring-border";
  return (
    <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-medium ring-1 ${cls}`}>
      <Icon className="size-3" />
      {label}
    </span>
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
    <div>
      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
      {hint && <div className="mt-1 text-[10px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="mb-1.5 font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      {children}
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

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-background/60 px-2 py-1">
      <div className="font-mono text-[9px] uppercase text-muted-foreground">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}

function FlowStatusBadge({ status }: { status: AIFlow["status"] }) {
  const map: Record<AIFlow["status"], { cls: string; Icon: typeof Activity }> = {
    "đang chạy": { cls: "bg-primary/15 text-primary ring-primary/30", Icon: Activity },
    "tạm dừng": { cls: "bg-accent/15 text-accent ring-accent/30", Icon: Pause },
    "chờ duyệt": { cls: "bg-destructive/15 text-destructive ring-destructive/30", Icon: ShieldCheck },
    "hoàn tất": { cls: "bg-background text-muted-foreground ring-border", Icon: CheckCircle2 },
    "thất bại": { cls: "bg-destructive/15 text-destructive ring-destructive/30", Icon: XCircle },
    "nháp": { cls: "bg-background text-muted-foreground ring-border", Icon: Settings2 },
  };
  const m = map[status];
  return (
    <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ring-1 ${m.cls}`}>
      <m.Icon className="size-3" /> {status}
    </span>
  );
}

function ApprovalBadge({ approval }: { approval: AIFlow["approval"] }) {
  const map: Record<AIFlow["approval"], string> = {
    "đã duyệt": "bg-primary/15 text-primary ring-primary/30",
    "chờ duyệt": "bg-destructive/15 text-destructive ring-destructive/30",
    "bị từ chối": "bg-background text-muted-foreground ring-border",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] ring-1 ${map[approval]}`}>
      {approval}
    </span>
  );
}

function FlowStepIcon({ kind }: { kind: FlowStep["kind"] }) {
  const map: Record<FlowStep["kind"], typeof ScanSearch> = {
    select_chapters: Layers,
    preflight: ScanSearch,
    extract: Sparkles,
    merge_buckets: Layers,
    verify: ShieldCheck,
    gap_fill: Zap,
    resolve: FileSearch,
    merge: ChevronDown,
    policy: Shield,
    image_job: ImageIcon,
    notify: Send,
  };
  const Icon = map[kind];
  return <Icon className="size-3 text-primary" />;
}

function BarChart7d() {
  const max = Math.max(...dailyStats.map((d) => d.items));
  return (
    <div className="flex h-40 items-end gap-2">
      {dailyStats.map((d) => (
        <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
          <div className="flex w-full flex-col-reverse">
            <div
              className="w-full rounded-t bg-primary/70"
              style={{ height: `${(d.approved / max) * 130}px` }}
              title={`${d.approved} đã duyệt`}
            />
            <div
              className="w-full bg-destructive/70"
              style={{ height: `${(d.review / max) * 130}px` }}
              title={`${d.review} cần duyệt`}
            />
          </div>
          <div className="font-mono text-[10px] text-muted-foreground">{d.day}</div>
        </div>
      ))}
    </div>
  );
}

function RunStatusVi({ status, attempts }: { status: string; attempts: number }) {
  const map: Record<string, { c: string; Icon: typeof CheckCircle2; vi: string }> = {
    ok: { c: "text-primary", Icon: CheckCircle2, vi: "thành công" },
    partial: { c: "text-accent", Icon: AlertTriangle, vi: "một phần" },
    failed: { c: "text-destructive", Icon: XCircle, vi: "thất bại" },
    skipped: { c: "text-muted-foreground", Icon: Pause, vi: "bỏ qua" },
    running: { c: "text-accent", Icon: Activity, vi: "đang chạy" },
  };
  const m = map[status] ?? map.ok;
  return (
    <span className={`flex items-center gap-1 ${m.c}`}>
      <m.Icon className="size-3.5" />
      <span className="text-[10.5px]">{m.vi}</span>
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
    auto_publish: { Icon: CheckCircle2, bg: "border-primary/30 bg-primary/10 text-primary", desc: "Tin cậy cao + rủi ro thấp" },
    publish_with_label: { Icon: Sparkles, bg: "border-accent/30 bg-accent/10 text-accent", desc: "Hiện kèm nhãn AI" },
    raw_only: { Icon: ScanSearch, bg: "border-border bg-panel/60 text-muted-foreground", desc: "Lưu raw, chưa vào canonical" },
    drop: { Icon: Trash2, bg: "border-border bg-background/50 text-muted-foreground", desc: "Giá trị thấp · trùng" },
    needs_human: { Icon: Shield, bg: "border-destructive/30 bg-destructive/10 text-destructive", desc: "Cần con người duyệt" },
  };
  return map[k] ?? map.raw_only;
}

function dispositionVi(k: string) {
  return (
    {
      auto_publish: "tự đăng",
      publish_with_label: "đăng có nhãn",
      raw_only: "chỉ raw",
      drop: "loại bỏ",
      needs_human: "cần duyệt",
    }[k] ?? k
  );
}

function modelShort(id: string) {
  return aiModels.find((m) => m.id === id)?.label ?? id.split("/").pop() ?? id;
}
