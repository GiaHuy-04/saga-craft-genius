// Mock data mirroring AGENTS.md schema (raw evidence vs aggregated, spoiler-safe, evidence-first)

export type Disposition =
  | "auto_publish"
  | "publish_with_label"
  | "raw_only"
  | "drop"
  | "needs_human";

export type ReviewReason =
  | "entity_conflict"
  | "ambiguous_canonical_target"
  | "high_impact_inference"
  | "visual_trait_conflict"
  | "missing_evidence"
  | "map_coordinate_conflict"
  | "relationship_conflict";

export type ReviewItem = {
  id: string;
  itemType:
    | "alias"
    | "faction_membership"
    | "cultivation_event"
    | "romance_signal"
    | "visual_trait"
    | "map_coord"
    | "relationship_change"
    | "canonical_create";
  storyId: string;
  chapterNo: number;
  paragraphIndex: number;
  surfaceText: string;
  exactSourceText: string;
  proposedTarget: string;
  proposedAction: string;
  consequences: string;
  rejectMeans: string;
  evidenceCount: number;
  extractionConfidence: number;
  verificationConfidence: number;
  hallucinationRisk: number;
  changeRisk: number;
  sourceSupportLevel: "direct" | "chapter_context" | "inferred" | "weak";
  valueLevel: "profile" | "image" | "graph" | "map" | "timeline" | "search" | "low_value";
  reason: ReviewReason;
  verdict: "confirm" | "partial" | "review" | "reject";
  disposition: Disposition;
  status: "pending" | "approved" | "rejected" | "machine_pending";
};

export type AIRun = {
  id: string;
  chapterNo: number;
  template: string;
  model: string;
  status: "ok" | "failed" | "partial" | "skipped" | "running";
  startedAt: string;
  durationMs: number;
  tokensIn: number;
  tokensOut: number;
  itemCount: number;
  autoPublished: number;
  rawOnly: number;
  dropped: number;
  reviewed: number;
  conflicts: number;
  attempts: 1 | 2 | 3;
};

export type Template = {
  id: string;
  type: string;
  version: string;
  fields: string[];
  description: string;
  active: boolean;
};

export type PipelineStage = {
  key: string;
  label: string;
  desc: string;
  in: number;
  out: number;
  drop: number;
};

export const pipelineStages: PipelineStage[] = [
  {
    key: "select",
    label: "Chọn chương",
    desc: "Runner chọn (storyId, chapterNo) chưa enrich hoặc sourceHash đổi.",
    in: 12,
    out: 12,
    drop: 0,
  },
  {
    key: "preflight",
    label: "Preflight DB",
    desc: "Quét deterministic: alias, title+tên, keyword đã có trong DB → tạo candidate canonical links.",
    in: 12,
    out: 12,
    drop: 0,
  },
  {
    key: "extract",
    label: "AI Extraction",
    desc: "Gửi FULL chapter + preflight + known summaries + template schema. Trả JSON đúng buckets.",
    in: 12,
    out: 184,
    drop: 0,
  },
  {
    key: "verify",
    label: "Verifier (pass 2)",
    desc: "AI thứ 2 nhận full chapter + paragraph + exactSourceText + extracted JSON, verdict field-level.",
    in: 184,
    out: 167,
    drop: 17,
  },
  {
    key: "resolve",
    label: "Resolver",
    desc: "Match canonical bằng alias/preflight/title+name. Tạo placeholder cho proper named entity.",
    in: 167,
    out: 167,
    drop: 0,
  },
  {
    key: "merge",
    label: "Merge add-only",
    desc: "Append vào raw collections / canonical placeholders. Không overwrite approved data.",
    in: 167,
    out: 167,
    drop: 0,
  },
  {
    key: "policy",
    label: "Policy gate",
    desc: "REVIEW_AUTOMATION_POLICY phân nhánh theo confidence + risk + valueLevel + impact.",
    in: 167,
    out: 167,
    drop: 0,
  },
];

export const dispositionBreakdown = {
  auto_publish: 98,
  publish_with_label: 31,
  raw_only: 22,
  drop: 9,
  needs_human: 7,
};

export const reviewItems: ReviewItem[] = [
  {
    id: "rv_001",
    itemType: "faction_membership",
    storyId: "pham-nhan-tu-tien",
    chapterNo: 60,
    paragraphIndex: 4,
    surfaceText: "Hàn Lập gia nhập Hoàng Phong Cốc",
    exactSourceText:
      "Hàn Lập cuối cùng cũng đặt chân lên Hoàng Phong Sơn, chính thức trở thành đệ tử ngoại môn của Hoàng Phong Cốc.",
    proposedTarget: "han-lap → hoang-phong-coc",
    proposedAction: "Append faction_memberships (membershipType=outer_member, from=ch60)",
    consequences:
      "Hồ sơ Hàn Lập sẽ thêm Hoàng Phong Cốc vào affiliations; Tông môn page +1 thành viên; Graph thêm cạnh fellow_sect.",
    rejectMeans: "Đánh dấu không quan trọng — giữ raw evidence, không update profile/graph/sect.",
    evidenceCount: 2,
    extractionConfidence: 0.88,
    verificationConfidence: 0.82,
    hallucinationRisk: 0.18,
    changeRisk: 0.55,
    sourceSupportLevel: "direct",
    valueLevel: "profile",
    reason: "high_impact_inference",
    verdict: "confirm",
    disposition: "needs_human",
    status: "pending",
  },
  {
    id: "rv_002",
    itemType: "alias",
    storyId: "pham-nhan-tu-tien",
    chapterNo: 95,
    paragraphIndex: 2,
    surfaceText: "Hàn lão ma",
    exactSourceText: '"Hàn lão ma đã ra tay rồi sao?" Một tiếng thì thầm vang lên.',
    proposedTarget: "han-lap.aliases ← 'Hàn lão ma'",
    proposedAction: "Append alias (alias quality gate passed)",
    consequences: "Search/highlight nhận ra danh xưng mới; image prompt vẫn dùng canonical name.",
    rejectMeans: "Giữ raw mention (mentionType=title), không thêm vào aliases canonical.",
    evidenceCount: 5,
    extractionConfidence: 0.92,
    verificationConfidence: 0.9,
    hallucinationRisk: 0.08,
    changeRisk: 0.2,
    sourceSupportLevel: "direct",
    valueLevel: "search",
    reason: "ambiguous_canonical_target",
    verdict: "confirm",
    disposition: "publish_with_label",
    status: "pending",
  },
  {
    id: "rv_003",
    itemType: "romance_signal",
    storyId: "pham-nhan-tu-tien",
    chapterNo: 180,
    paragraphIndex: 12,
    surfaceText: "Nam Cung Uyển nhìn Hàn Lập rất lâu",
    exactSourceText: "Nam Cung Uyển nhìn hắn rất lâu, ánh mắt mang theo điều khó nói.",
    proposedTarget: "romance_signals: nam-cung-uyen → han-lap (subtle_attraction)",
    proposedAction: "Insert romance_signal (intensity=0.4, signalDirection=one_way)",
    consequences:
      "Quan hệ chuyển từ neutral → ambiguous_interest. KHÔNG kết luận confirmed_romance — chỉ raw signal.",
    rejectMeans: "Drop signal — không ảnh hưởng relationship_arcs.",
    evidenceCount: 1,
    extractionConfidence: 0.71,
    verificationConfidence: 0.65,
    hallucinationRisk: 0.32,
    changeRisk: 0.45,
    sourceSupportLevel: "chapter_context",
    valueLevel: "graph",
    reason: "high_impact_inference",
    verdict: "partial",
    disposition: "needs_human",
    status: "pending",
  },
  {
    id: "rv_004",
    itemType: "visual_trait",
    storyId: "pham-nhan-tu-tien",
    chapterNo: 60,
    paragraphIndex: 8,
    surfaceText: "đôi mắt sâu thẳm như đêm",
    exactSourceText: "Đôi mắt hắn lúc này sâu thẳm như đêm, không còn chút ngây ngô của thiếu niên.",
    proposedTarget: "han-lap.visual_profile.stableTraits ← eyes:'deep, night-like'",
    proposedAction: "Append stable visual trait (sẽ ảnh hưởng portrait prompt)",
    consequences: "Canonical portrait sẽ regenerate với mắt sâu thẳm; áp dụng từ chapter 60+.",
    rejectMeans: "Drop — không update visual profile, không trigger image job.",
    evidenceCount: 3,
    extractionConfidence: 0.84,
    verificationConfidence: 0.78,
    hallucinationRisk: 0.22,
    changeRisk: 0.7,
    sourceSupportLevel: "direct",
    valueLevel: "image",
    reason: "visual_trait_conflict",
    verdict: "confirm",
    disposition: "needs_human",
    status: "pending",
  },
  {
    id: "rv_005",
    itemType: "map_coord",
    storyId: "pham-nhan-tu-tien",
    chapterNo: 52,
    paragraphIndex: 1,
    surfaceText: "Thái Nam ở phía đông Việt Quốc",
    exactSourceText: "Quảng trường Thái Nam đầy ắp tu sĩ trẻ tuổi áo gấm.",
    proposedTarget: "thai-nam.coordinates (ai_inferred, confidence=0.42)",
    proposedAction: "Insert map node với coordinateType=ai_inferred",
    consequences: "Bản đồ thêm điểm Thái Nam (label inferred). Routes tới đây sẽ là 'inferred'.",
    rejectMeans: "Tạo node KHÔNG coordinate — chỉ hiện trong location list.",
    evidenceCount: 1,
    extractionConfidence: 0.55,
    verificationConfidence: 0.48,
    hallucinationRisk: 0.45,
    changeRisk: 0.6,
    sourceSupportLevel: "weak",
    valueLevel: "map",
    reason: "map_coordinate_conflict",
    verdict: "review",
    disposition: "needs_human",
    status: "pending",
  },
  {
    id: "rv_006",
    itemType: "cultivation_event",
    storyId: "pham-nhan-tu-tien",
    chapterNo: 60,
    paragraphIndex: 6,
    surfaceText: "Trúc Cơ thành công",
    exactSourceText: "Linh khí cuồn cuộn... hắn đã thành công đột phá Trúc Cơ Sơ Kỳ.",
    proposedTarget: "han-lap.cultivation_progression ← realm='Trúc Cơ Sơ Kỳ' (breakthrough)",
    proposedAction: "Append cultivation event (eventType=breakthrough)",
    consequences:
      "currentRealm cập nhật. Profile, timeline, predict-arc đều thay đổi từ chapter 60.",
    rejectMeans: "Drop — currentRealm vẫn là Luyện Khí, profile không đổi.",
    evidenceCount: 4,
    extractionConfidence: 0.96,
    verificationConfidence: 0.94,
    hallucinationRisk: 0.05,
    changeRisk: 0.5,
    sourceSupportLevel: "direct",
    valueLevel: "profile",
    reason: "high_impact_inference",
    verdict: "confirm",
    disposition: "auto_publish",
    status: "approved",
  },
];

export const aiRuns: AIRun[] = [
  {
    id: "run_2451",
    chapterNo: 95,
    template: "full_enrichment",
    model: "google/gemini-3-flash-preview",
    status: "ok",
    startedAt: "2026-05-12 09:14:22",
    durationMs: 18420,
    tokensIn: 8420,
    tokensOut: 2104,
    itemCount: 24,
    autoPublished: 14,
    rawOnly: 6,
    dropped: 2,
    reviewed: 2,
    conflicts: 0,
    attempts: 1,
  },
  {
    id: "run_2450",
    chapterNo: 60,
    template: "cultivation_enrichment",
    model: "google/gemini-3-flash-preview",
    status: "partial",
    startedAt: "2026-05-12 09:11:08",
    durationMs: 22150,
    tokensIn: 6240,
    tokensOut: 980,
    itemCount: 8,
    autoPublished: 5,
    rawOnly: 1,
    dropped: 0,
    reviewed: 2,
    conflicts: 1,
    attempts: 2,
  },
  {
    id: "run_2449",
    chapterNo: 52,
    template: "map_enrichment",
    model: "google/gemini-3-flash-preview",
    status: "ok",
    startedAt: "2026-05-12 09:08:11",
    durationMs: 14220,
    tokensIn: 5102,
    tokensOut: 720,
    itemCount: 6,
    autoPublished: 3,
    rawOnly: 2,
    dropped: 0,
    reviewed: 1,
    conflicts: 0,
    attempts: 1,
  },
  {
    id: "run_2448",
    chapterNo: 25,
    template: "full_enrichment",
    model: "openai/gpt-5-mini",
    status: "failed",
    startedAt: "2026-05-12 09:02:50",
    durationMs: 901_000,
    tokensIn: 0,
    tokensOut: 0,
    itemCount: 0,
    autoPublished: 0,
    rawOnly: 0,
    dropped: 0,
    reviewed: 0,
    conflicts: 0,
    attempts: 3,
  },
  {
    id: "run_2447",
    chapterNo: 8,
    template: "relationship_enrichment",
    model: "google/gemini-3-flash-preview",
    status: "ok",
    startedAt: "2026-05-12 08:58:01",
    durationMs: 9810,
    tokensIn: 3210,
    tokensOut: 612,
    itemCount: 5,
    autoPublished: 3,
    rawOnly: 1,
    dropped: 1,
    reviewed: 0,
    conflicts: 0,
    attempts: 1,
  },
];

/* ───── 14 atomic templates (one bucket each) + 1 combined preset ───── */
export type TemplateGroup = "foundation" | "world" | "graph_map" | "events" | "identity";

export type TemplateMeta = Template & {
  group: TemplateGroup;
  /** trường JSON envelope template trả về */
  bucket: string;
  /** template phụ thuộc — phải chạy sau */
  dependsOn?: string[];
  /** ước lượng token output trung bình / chương */
  avgTokensOut?: number;
};

export const templates: TemplateMeta[] = [
  // FOUNDATION (luôn cần — phase 1)
  { id: "tpl_character", type: "character", version: "2.0", group: "foundation", bucket: "characters",
    fields: ["name", "aliases", "role", "firstAppearanceCh", "summary"],
    description: "Nhân vật cốt lõi: tên, alias, vai trò, lần xuất hiện đầu tiên.",
    avgTokensOut: 1800, active: true },
  { id: "tpl_faction", type: "faction", version: "1.4", group: "foundation", bucket: "factions",
    fields: ["name", "type", "headquarters", "leader", "firstAppearanceCh"],
    description: "Phe phái / tông môn: tên, loại, đại bản doanh, thủ lĩnh.",
    avgTokensOut: 1100, active: true },
  { id: "tpl_location", type: "location", version: "1.3", group: "foundation", bucket: "locations",
    fields: ["name", "type", "parentLocation", "firstAppearanceCh"],
    description: "Địa điểm: tên, loại, cha địa lý.", avgTokensOut: 900, active: true },
  { id: "tpl_relationship", type: "relationship", version: "1.5", group: "foundation", bucket: "relationships",
    fields: ["fromCharacter", "toCharacter", "label", "since"],
    description: "Quan hệ giữa hai nhân vật (label tổng quát, không phải sự kiện).",
    avgTokensOut: 1400, active: true },

  // WORLD (phase 2 — phụ thuộc foundation)
  { id: "tpl_cultivation", type: "cultivation", version: "1.6", group: "world", bucket: "cultivation",
    fields: ["realmTransitions", "techniques", "artifacts", "spiritRoot"],
    description: "Đột phá, công pháp, pháp bảo, linh căn.",
    dependsOn: ["character"], avgTokensOut: 1600, active: true },
  { id: "tpl_map", type: "map", version: "1.1", group: "graph_map", bucket: "mapNodes",
    fields: ["nodes", "edges", "coordinates", "routes"],
    description: "Map node + cạnh nối + toạ độ (canonical / ai_inferred).",
    dependsOn: ["location"], avgTokensOut: 1200, active: true },
  { id: "tpl_timeline", type: "timeline", version: "1.2", group: "foundation", bucket: "timeline",
    fields: ["events", "chapterRef", "involvedEntities"],
    description: "Mốc thời gian chính của chương — neo cho các bucket sau.",
    avgTokensOut: 1300, active: true },
  { id: "tpl_visual_traits", type: "visual_traits", version: "1.0", group: "world", bucket: "visualTraits",
    fields: ["character", "hair", "eyes", "clothing", "weapon", "permanent"],
    description: "Đặc điểm hình thể bền vững (làm input cho sinh ảnh).",
    dependsOn: ["character"], avgTokensOut: 1500, active: true },

  // EVENTS (phase 3 — phụ thuộc foundation + timeline)
  { id: "tpl_relation_events", type: "relation_events", version: "1.0", group: "events", bucket: "relationEvents",
    fields: ["chapterNo", "actors", "delta", "evidence"],
    description: "Sự kiện thay đổi quan hệ (gặp lần đầu, kết nghĩa, phản bội…).",
    dependsOn: ["relationship", "timeline"], avgTokensOut: 1700, active: true },
  { id: "tpl_character_attributes", type: "character_attributes", version: "1.0", group: "events", bucket: "characterAttributes",
    fields: ["character", "trait", "value", "source"],
    description: "Thuộc tính phái sinh (tính cách, kỹ năng, danh hiệu).",
    dependsOn: ["character"], avgTokensOut: 1100, active: true },
  { id: "tpl_location_events", type: "location_events", version: "1.0", group: "events", bucket: "locationEvents",
    fields: ["location", "event", "chapterNo", "actors"],
    description: "Sự kiện xảy ra tại địa điểm.",
    dependsOn: ["location", "timeline"], avgTokensOut: 1300, active: true },
  { id: "tpl_faction_events", type: "faction_events", version: "1.0", group: "events", bucket: "factionEvents",
    fields: ["faction", "event", "chapterNo", "impact"],
    description: "Sự kiện phe phái: chiến tranh, kết minh, suy vong.",
    dependsOn: ["faction", "timeline"], avgTokensOut: 1300, active: true },

  // IDENTITY / SCENES (phase 4 — phụ thuộc gần như tất cả)
  { id: "tpl_scenes", type: "scenes", version: "1.0", group: "identity", bucket: "scenes",
    fields: ["chapterNo", "sceneNo", "summary", "location", "actors", "mood"],
    description: "Phân cảnh trong chương — neo cho map / sinh ảnh / search.",
    dependsOn: ["location", "character", "timeline"], avgTokensOut: 2000, active: true },
  { id: "tpl_identity_claims", type: "identity_claims", version: "1.0", group: "identity", bucket: "identityClaims",
    fields: ["claim", "claimedBy", "evidence", "confidence"],
    description: "Xác nhận / phủ định danh tính ẩn (vai trò thật, nguồn gốc).",
    dependsOn: ["character"], avgTokensOut: 900, active: true },

  // Combined fallback
  { id: "tpl_full", type: "full_enrichment", version: "2.0", group: "foundation", bucket: "all",
    fields: ["characters", "factions", "locations", "relationships", "cultivation", "timeline", "visualTraits", "relationEvents", "characterAttributes", "locationEvents", "factionEvents", "scenes", "identityClaims", "mapNodes"],
    description: "Combined-JSON: gửi 1 prompt, trả tất cả 14 bucket trong một envelope (tiết kiệm token nhưng yêu cầu model mạnh).",
    avgTokensOut: 9500, active: true },
];

/* ───── Workflow presets ───── */
export type WorkflowPreset = {
  id: string;
  label: string;
  description: string;
  templates: string[]; // template.type
  executionMode: "combined_json" | "parallel" | "sequential";
  gapFill: boolean;
};

export const workflowPresets: WorkflowPreset[] = [
  {
    id: "preset_full",
    label: "Đầy đủ (14 template)",
    description: "Chạy toàn bộ pipeline + gap-fill round bù trường thiếu. Khuyên dùng combined-JSON cho model mạnh.",
    templates: ["character", "faction", "location", "relationship", "cultivation", "map", "timeline", "visual_traits", "relation_events", "character_attributes", "location_events", "faction_events", "scenes", "identity_claims"],
    executionMode: "combined_json",
    gapFill: true,
  },
  {
    id: "preset_foundation",
    label: "Foundation",
    description: "Khởi tạo dữ liệu nền: nhân vật, phe phái, địa điểm, quan hệ, timeline.",
    templates: ["character", "faction", "location", "relationship", "timeline"],
    executionMode: "parallel",
    gapFill: false,
  },
  {
    id: "preset_phase5",
    label: "Phase 5 (graph + map)",
    description: "Sau foundation: dựng đồ thị quan hệ + bản đồ + sự kiện liên đới.",
    templates: ["relationship", "relation_events", "map", "location_events", "faction_events"],
    executionMode: "parallel",
    gapFill: true,
  },
  {
    id: "preset_world",
    label: "World (visual + cultivation)",
    description: "Làm giàu thế giới: tu luyện, đặc điểm hình thể, phân cảnh để sinh ảnh.",
    templates: ["cultivation", "visual_traits", "scenes", "identity_claims"],
    executionMode: "sequential",
    gapFill: true,
  },
  {
    id: "preset_custom",
    label: "Tự chọn",
    description: "Tự chọn template + execution mode + gap-fill.",
    templates: [],
    executionMode: "parallel",
    gapFill: false,
  },
];



export const dailyStats = [
  { day: "T2", chapters: 8, items: 142, review: 4, approved: 138 },
  { day: "T3", chapters: 12, items: 218, review: 7, approved: 205 },
  { day: "T4", chapters: 6, items: 98, review: 3, approved: 92 },
  { day: "T5", chapters: 14, items: 256, review: 9, approved: 240 },
  { day: "T6", chapters: 11, items: 198, review: 6, approved: 184 },
  { day: "T7", chapters: 9, items: 162, review: 5, approved: 153 },
  { day: "CN", chapters: 7, items: 124, review: 3, approved: 118 },
];

export const trustScore = {
  overall: 0.86,
  byCategory: {
    "Nhân vật": 0.92,
    "Tông môn": 0.88,
    "Địa điểm": 0.74,
    "Quan hệ": 0.81,
    "Công pháp": 0.9,
    "Visual": 0.79,
    "Map coord": 0.62,
  },
};

/* ─────────── Models, Flows, Token usage (mock) ─────────── */

export type AIModel = {
  id: string;
  label: string;
  provider: "Google" | "OpenAI";
  speed: "rất nhanh" | "nhanh" | "trung bình" | "chậm";
  quality: 1 | 2 | 3 | 4 | 5;
  pricePer1kIn: number; // USD
  pricePer1kOut: number;
  contextK: number;
  good: string;
  recommended?: boolean;
};

export const aiModels: AIModel[] = [
  {
    id: "google/gemini-3-flash-preview",
    label: "Gemini 3 Flash",
    provider: "Google",
    speed: "rất nhanh",
    quality: 4,
    pricePer1kIn: 0.0003,
    pricePer1kOut: 0.0025,
    contextK: 1000,
    good: "Mặc định cho enrichment full-chapter, cân bằng chi phí/chất lượng.",
    recommended: true,
  },
  {
    id: "google/gemini-2.5-pro",
    label: "Gemini 2.5 Pro",
    provider: "Google",
    speed: "trung bình",
    quality: 5,
    pricePer1kIn: 0.00125,
    pricePer1kOut: 0.01,
    contextK: 2000,
    good: "Verifier Pass-2 cho item rủi ro cao, suy luận sâu, ngữ cảnh lớn.",
  },
  {
    id: "google/gemini-2.5-flash-lite",
    label: "Gemini 2.5 Flash-Lite",
    provider: "Google",
    speed: "rất nhanh",
    quality: 2,
    pricePer1kIn: 0.0001,
    pricePer1kOut: 0.0004,
    contextK: 1000,
    good: "Preflight, classify, dedup — khối lượng lớn giá rẻ.",
  },
  {
    id: "openai/gpt-5",
    label: "GPT-5",
    provider: "OpenAI",
    speed: "chậm",
    quality: 5,
    pricePer1kIn: 0.005,
    pricePer1kOut: 0.015,
    contextK: 400,
    good: "Verifier khi item ảnh hưởng canonical lớn (canonical_create).",
  },
  {
    id: "openai/gpt-5-mini",
    label: "GPT-5 Mini",
    provider: "OpenAI",
    speed: "nhanh",
    quality: 3,
    pricePer1kIn: 0.001,
    pricePer1kOut: 0.004,
    contextK: 400,
    good: "Fallback khi Gemini lỗi/timeout.",
  },
];

export type FlowStepKind =
  | "select_chapters"
  | "preflight"
  | "extract"
  | "merge_buckets"
  | "verify"
  | "gap_fill"
  | "resolve"
  | "merge"
  | "policy"
  | "image_job"
  | "notify";

export type ExecutionMode = "combined_json" | "parallel" | "sequential";

export type TemplateProgress = {
  template: string;
  done: number;
  total: number;
  status: "queued" | "running" | "ok" | "partial" | "failed";
  avgItems?: number;
  missingFields?: number;
};



export type FlowStep = {
  kind: FlowStepKind;
  label: string;
  model?: string;
  note?: string;
};

export type ChapterRunStatus = "queued" | "running" | "ok" | "partial" | "failed" | "skipped";

export type ChapterRun = {
  no: number;
  title?: string;
  status: ChapterRunStatus;
  template?: string;
  model?: string;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  itemCount?: number;
  tokensIn?: number;
  tokensOut?: number;
  costUsd?: number;
  note?: string;
};

export type AIFlow = {
  id: string;
  name: string;
  scope: string;
  status: "đang chạy" | "tạm dừng" | "hoàn tất" | "chờ duyệt" | "thất bại" | "nháp";
  approval: "đã duyệt" | "chờ duyệt" | "bị từ chối";
  createdBy: string;
  createdAt: string;
  progress: number;
  chaptersTotal: number;
  chaptersDone: number;
  steps: FlowStep[];
  budgetUsd: number;
  spentUsd: number;
  /* ─── operational / live ─── */
  templates: string[];
  chapterRange?: { from: number; to: number };
  currentChapter?: number;
  currentStep?: FlowStepKind;
  currentModel?: string;
  currentTemplate?: string;
  enrichedUpTo?: number;
  etaSec?: number;
  throughputPerMin?: number;
  concurrency?: number;
  lastError?: string;
  chapterLog: ChapterRun[];
  /* ─── execution config ─── */
  executionMode?: ExecutionMode;
  gapFill?: boolean;
  gapFillRound?: number;
  presetId?: string;
  /* ─── per-template live progress ─── */
  templateProgress?: TemplateProgress[];
  /* ─── số item flow này đã đẩy vào hàng đợi phê duyệt người ─── */
  needsHumanCount?: number;
};

/* ─────────────── Derived helpers (ngữ nghĩa mới, không đổi schema) ─────────────── */

/** Phân nhóm flow theo cách người dùng hiểu, thay cho "status + approval" mơ hồ.
 *  GHI CHÚ NGỮ NGHĨA (rất dễ nhầm — đọc kỹ):
 *  - "awaiting_approval" CHỈ áp dụng cho flow SINH ẢNH (image_portrait, image_scene).
 *    Sinh ảnh ghi đè portrait/scene canonical mà độc giả sẽ thấy ngay → admin phải
 *    duyệt prompt + chốt ảnh đầu ra TRƯỚC khi tốn token model ảnh.
 *  - Flow TRÍCH XUẤT THÔNG TIN (character/faction/location/relationship/...) KHÔNG
 *    bao giờ rơi vào bucket này. AI chỉ thu thập sự kiện vào kho dữ liệu — không
 *    cần con người "duyệt kế hoạch" trước. Item nào AI không đủ tự tin sẽ rơi vào
 *    "Hàng chờ duyệt · kết quả" (ReviewQueueV2) SAU khi đã có data, không phải
 *    cổng trước-khi-chạy. */
export type FlowBucket =
  | "running"
  | "awaiting_approval" // chờ admin duyệt SINH ẢNH — không dùng cho extraction
  | "paused"
  | "failed"
  | "done"
  | "draft";

export function getFlowBucket(f: AIFlow): FlowBucket {
  if (f.approval === "chờ duyệt") return "awaiting_approval";
  if (f.status === "đang chạy") return "running";
  if (f.status === "tạm dừng") return "paused";
  if (f.status === "thất bại") return "failed";
  if (f.status === "hoàn tất") return "done";
  if (f.status === "nháp") return "draft";
  return "running";
}

/** Lý do flow phải qua cổng duyệt admin TRƯỚC KHI CHẠY.
 *  Chỉ có 1 lý do duy nhất: flow sẽ sinh ảnh canonical. Mọi flow khác (trích xuất
 *  text, verify, gap-fill, recap) tự chạy — chi phí thì theo dõi qua budget, model
 *  đắt thì giới hạn bằng policy gate, không chặn bằng admin gate. */
export type ApprovalReason = {
  code: "canonical_overwrite";
  label: string;
  detail: string;
};

export function getApprovalReason(f: AIFlow): ApprovalReason | null {
  if (f.templates.some((t) => t.startsWith("image_"))) {
    return {
      code: "canonical_overwrite",
      label: "Sinh ảnh canonical",
      detail:
        "Flow này sẽ tạo/ghi đè ảnh nhân vật hoặc cảnh canonical mà độc giả sẽ thấy ngay. Admin cần duyệt prompt + xác nhận ảnh đầu ra trước khi tốn token model ảnh.",
    };
  }
  return null;
}


export const aiFlows: AIFlow[] = [
  {
    id: "flow_201",
    name: "Enrichment chương mới (60 → 70)",
    scope: "pham-nhan-tu-tien · ch 60-70 · 3 template song song",
    status: "đang chạy",
    approval: "đã duyệt",
    createdBy: "admin@moonlight",
    createdAt: "2026-05-12 09:14",
    progress: 0.6,
    chaptersTotal: 11,
    chaptersDone: 7,
    steps: [
      { kind: "select_chapters", label: "Chọn 11 chương" },
      { kind: "preflight", label: "Preflight DB (alias, keyword)" },
      { kind: "extract", label: "Trích xuất 14 bucket (combined JSON)", model: "google/gemini-2.5-pro" },
      { kind: "merge_buckets", label: "Tách envelope → 14 bucket" },
      { kind: "verify", label: "Verifier Pass-2 item rủi ro", model: "google/gemini-2.5-pro" },
      { kind: "gap_fill", label: "Gap-fill round bù trường thiếu", model: "google/gemini-3-flash-preview" },
      { kind: "resolve", label: "Resolver canonical" },
      { kind: "merge", label: "Merge add-only" },
      { kind: "policy", label: "Policy gate → review queue" },
    ],
    budgetUsd: 2.5,
    spentUsd: 1.42,
    templates: ["character", "faction", "location", "relationship", "cultivation", "map", "timeline", "visual_traits", "relation_events", "character_attributes", "location_events", "faction_events", "scenes", "identity_claims"],
    executionMode: "combined_json",
    gapFill: true,
    gapFillRound: 1,
    presetId: "preset_full",
    chapterRange: { from: 60, to: 70 },
    currentChapter: 68,
    currentStep: "verify",
    currentModel: "google/gemini-2.5-pro",
    currentTemplate: "scenes",
    enrichedUpTo: 67,
    etaSec: 312,
    throughputPerMin: 0.9,
    concurrency: 2,
    templateProgress: [
      { template: "character", done: 7, total: 11, status: "running", avgItems: 4, missingFields: 1 },
      { template: "faction", done: 7, total: 11, status: "running", avgItems: 2 },
      { template: "location", done: 7, total: 11, status: "running", avgItems: 3 },
      { template: "relationship", done: 7, total: 11, status: "running", avgItems: 5, missingFields: 3 },
      { template: "cultivation", done: 7, total: 11, status: "running", avgItems: 2 },
      { template: "map", done: 6, total: 11, status: "running", avgItems: 4 },
      { template: "timeline", done: 7, total: 11, status: "running", avgItems: 6 },
      { template: "visual_traits", done: 6, total: 11, status: "running", avgItems: 3, missingFields: 4 },
      { template: "relation_events", done: 6, total: 11, status: "running", avgItems: 4 },
      { template: "character_attributes", done: 7, total: 11, status: "running", avgItems: 3 },
      { template: "location_events", done: 6, total: 11, status: "running", avgItems: 2 },
      { template: "faction_events", done: 6, total: 11, status: "running", avgItems: 1 },
      { template: "scenes", done: 5, total: 11, status: "running", avgItems: 7, missingFields: 2 },
      { template: "identity_claims", done: 4, total: 11, status: "partial", avgItems: 1, missingFields: 5 },
    ],
    chapterLog: [
      { no: 68, title: "Hàn lão ma", status: "running", template: "full_enrichment", model: "google/gemini-2.5-pro", startedAt: "09:42:11", tokensIn: 8420, tokensOut: 1980 },
      { no: 67, title: "Đột phá", status: "ok", template: "full_enrichment", model: "google/gemini-3-flash-preview", finishedAt: "09:41:02", durationMs: 18200, itemCount: 24, tokensIn: 8120, tokensOut: 2040, costUsd: 0.012 },
      { no: 66, title: "Linh khí cuồn cuộn", status: "partial", template: "cultivation_enrichment", model: "google/gemini-3-flash-preview", finishedAt: "09:39:48", durationMs: 17400, itemCount: 9, note: "1 item đẩy review", costUsd: 0.009 },
      { no: 65, title: "Hoàng Phong Cốc", status: "ok", template: "full_enrichment", model: "google/gemini-3-flash-preview", finishedAt: "09:38:30", durationMs: 16100, itemCount: 21, costUsd: 0.011 },
      { no: 64, title: "Tỷ thí", status: "ok", template: "relationship_enrichment", model: "google/gemini-3-flash-preview", finishedAt: "09:37:22", durationMs: 12200, itemCount: 7, costUsd: 0.006 },
      { no: 63, title: "Đêm trăng", status: "ok", template: "full_enrichment", model: "google/gemini-3-flash-preview", finishedAt: "09:36:01", durationMs: 15800, itemCount: 18, costUsd: 0.010 },
      { no: 62, title: "Bí mật", status: "ok", template: "full_enrichment", model: "google/gemini-3-flash-preview", finishedAt: "09:34:48", durationMs: 14900, itemCount: 16, costUsd: 0.010 },
      { no: 61, title: "Lên núi", status: "ok", template: "full_enrichment", model: "google/gemini-3-flash-preview", finishedAt: "09:33:30", durationMs: 14200, itemCount: 14, costUsd: 0.009 },
      { no: 69, title: "—", status: "queued", template: "full_enrichment" },
      { no: 70, title: "—", status: "queued", template: "full_enrichment" },
    ],
    needsHumanCount: 3,
  },
  {
    id: "flow_202",
    name: "Sinh ảnh nhân vật (Hàn Lập, Nam Cung Uyển)",
    scope: "2 nhân vật · canonical portrait + scene ch95",
    status: "chờ duyệt",
    approval: "chờ duyệt",
    createdBy: "editor@moonlight",
    createdAt: "2026-05-12 09:30",
    progress: 0,
    chaptersTotal: 0,
    chaptersDone: 0,
    steps: [
      { kind: "image_job", label: "Canonical portrait Hàn Lập", model: "google/gemini-3-flash-image-preview" },
      { kind: "image_job", label: "Canonical portrait Nam Cung Uyển", model: "google/gemini-3-flash-image-preview" },
      { kind: "image_job", label: "Scene ch95 — Hàn lão ma xuất thủ", model: "google/gemini-3-pro-image-preview" },
      { kind: "notify", label: "Báo editor khi xong" },
    ],
    budgetUsd: 0.8,
    spentUsd: 0,
    templates: ["image_portrait", "image_scene"],
    chapterLog: [],
  },
  {
    id: "flow_203",
    name: "Chuẩn hoá địa danh + toạ độ AI suy luận",
    scope: "all locations chưa có coord · template location_enrichment",
    status: "tạm dừng",
    approval: "đã duyệt",
    createdBy: "admin@moonlight",
    createdAt: "2026-05-11 22:08",
    progress: 0.35,
    chaptersTotal: 24,
    chaptersDone: 8,
    steps: [
      { kind: "select_chapters", label: "Quét locations chưa coord" },
      { kind: "extract", label: "Suy luận toạ độ", model: "google/gemini-2.5-pro" },
      { kind: "verify", label: "Verifier (high risk)", model: "openai/gpt-5" },
      { kind: "policy", label: "Map coord → needs_human" },
    ],
    budgetUsd: 1.2,
    spentUsd: 0.41,
    templates: ["location_enrichment"],
    chapterRange: { from: 1, to: 95 },
    currentChapter: 52,
    currentStep: "verify",
    currentModel: "openai/gpt-5",
    currentTemplate: "location_enrichment",
    enrichedUpTo: 51,
    etaSec: 0,
    throughputPerMin: 0,
    concurrency: 1,
    lastError: "Tạm dừng thủ công bởi admin@moonlight lúc 09:05",
    chapterLog: [
      { no: 52, title: "Quảng trường Thái Nam", status: "queued", template: "location_enrichment" },
      { no: 51, title: "Việt Quốc", status: "ok", template: "location_enrichment", model: "google/gemini-2.5-pro", finishedAt: "22:31:02", durationMs: 21000, itemCount: 5, costUsd: 0.024 },
      { no: 48, title: "Hoàng Phong Sơn", status: "ok", template: "location_enrichment", model: "google/gemini-2.5-pro", finishedAt: "22:28:40", durationMs: 19500, itemCount: 4, costUsd: 0.021 },
    ],
  },
  {
    id: "flow_204",
    name: "Recap arc 1 (ch 1-59) — RAG",
    scope: "Q&A spoiler-safe build summary",
    status: "hoàn tất",
    approval: "đã duyệt",
    createdBy: "admin@moonlight",
    createdAt: "2026-05-10 14:22",
    progress: 1,
    chaptersTotal: 59,
    chaptersDone: 59,
    steps: [
      { kind: "extract", label: "Tóm tắt mỗi chương", model: "google/gemini-3-flash-preview" },
      { kind: "merge", label: "Hợp nhất arc summary" },
    ],
    budgetUsd: 0.9,
    spentUsd: 0.74,
    templates: ["recap_summary"],
    chapterRange: { from: 1, to: 59 },
    enrichedUpTo: 59,
    chapterLog: [
      { no: 59, status: "ok", finishedAt: "15:02:10", durationMs: 9200, itemCount: 1, costUsd: 0.008 },
      { no: 58, status: "ok", finishedAt: "15:01:48", durationMs: 9100, itemCount: 1, costUsd: 0.008 },
    ],
  },
  {
    id: "flow_205",
    name: "Re-verify romance signals (rủi ro cao)",
    scope: "all romance_signal verdict=partial",
    status: "thất bại",
    approval: "đã duyệt",
    createdBy: "editor@moonlight",
    createdAt: "2026-05-12 02:11",
    progress: 0.2,
    chaptersTotal: 12,
    chaptersDone: 2,
    steps: [
      { kind: "verify", label: "Verifier nghiêm ngặt", model: "openai/gpt-5" },
      { kind: "policy", label: "Auto needs_human" },
    ],
    budgetUsd: 0.5,
    spentUsd: 0.12,
    templates: ["relationship_enrichment"],
    chapterRange: { from: 60, to: 180 },
    currentChapter: 95,
    currentStep: "verify",
    currentModel: "openai/gpt-5",
    enrichedUpTo: 62,
    lastError: "OpenAI API 429 — rate limit · attempt 3 thất bại lúc 02:48",
    concurrency: 1,
    chapterLog: [
      { no: 95, status: "failed", template: "relationship_enrichment", model: "openai/gpt-5", finishedAt: "02:48:11", note: "HTTP 429 sau 3 lần thử" },
      { no: 62, status: "ok", template: "relationship_enrichment", model: "openai/gpt-5", finishedAt: "02:31:00", durationMs: 26000, itemCount: 2, costUsd: 0.041 },
      { no: 61, status: "ok", template: "relationship_enrichment", model: "openai/gpt-5", finishedAt: "02:24:18", durationMs: 24000, itemCount: 1, costUsd: 0.039 },
    ],
  },
];

export const tokenDaily = [
  { day: "T2", inK: 142, outK: 28, costUsd: 0.31 },
  { day: "T3", inK: 218, outK: 41, costUsd: 0.48 },
  { day: "T4", inK: 98, outK: 19, costUsd: 0.22 },
  { day: "T5", inK: 256, outK: 52, costUsd: 0.61 },
  { day: "T6", inK: 198, outK: 38, costUsd: 0.46 },
  { day: "T7", inK: 162, outK: 32, costUsd: 0.38 },
  { day: "CN", inK: 124, outK: 24, costUsd: 0.28 },
];

export const tokenByModel = [
  { model: "Gemini 3 Flash", inK: 820, outK: 152, costUsd: 1.62, share: 0.62 },
  { model: "Gemini 2.5 Pro", inK: 240, outK: 48, costUsd: 0.78, share: 0.18 },
  { model: "GPT-5", inK: 92, outK: 26, costUsd: 0.85, share: 0.12 },
  { model: "Gemini Flash-Lite", inK: 184, outK: 24, costUsd: 0.10, share: 0.05 },
  { model: "GPT-5 Mini", inK: 32, outK: 8, costUsd: 0.06, share: 0.03 },
];

export const tokenByTemplate = [
  { template: "full_enrichment", calls: 67, costUsd: 1.84 },
  { template: "cultivation_enrichment", calls: 22, costUsd: 0.41 },
  { template: "relationship_enrichment", calls: 18, costUsd: 0.32 },
  { template: "location_enrichment", calls: 12, costUsd: 0.41 },
  { template: "character_enrichment", calls: 31, costUsd: 0.43 },
];

export const budget = {
  monthlyUsd: 50,
  spentUsd: 12.74,
  forecastUsd: 28.5,
  remainingUsd: 37.26,
};

/* ─────────────── v3 extensions — AGENTS.md alignment ─────────────── */

/** Mã lý do máy — group cho hàng chờ duyệt + audit log (Luật 5, 10) */
export type MachineReasonCode =
  | "identity_split"
  | "descriptor_name"
  | "provisional_reveal"
  | "transient_leak"
  | "visual_trait_conflict"
  | "realm_regression"
  | "status_flip"
  | "relationship_conflict"
  | "mutex_warn"
  | "family_blood_break"
  | "map_coordinate_conflict"
  | "canonical_overwrite"
  | "high_impact_inference"
  | "ambiguous_canonical_target"
  | "missing_evidence";

export const MACHINE_REASON_META: Record<MachineReasonCode, { label: string; group: string; vi: string }> = {
  identity_split:            { label: "Tách danh tính",     group: "Identity",     vi: "1 nhân vật bị nhận nhầm thành 2 (hoặc ngược lại)." },
  descriptor_name:           { label: "Tên do mô tả",       group: "Identity",     vi: "AI tưởng 'lão đầu áo trắng' là tên riêng." },
  provisional_reveal:        { label: "Lộ danh tạm",        group: "Identity",     vi: "Nhân vật ẩn vừa được tiết lộ — chờ merge vào canonical." },
  transient_leak:            { label: "Lẫn transient",      group: "Visual",       vi: "Đặc điểm tạm thời (vết máu, áo rách) bị ghi vào stable trait." },
  visual_trait_conflict:     { label: "Xung đột hình thể",  group: "Visual",       vi: "Đặc điểm mới mâu thuẫn với canonical đã duyệt." },
  realm_regression:          { label: "Tu vi tụt",          group: "Realm",        vi: "AI đề xuất giảm cảnh giới — vi phạm Luật 6 (monotonic)." },
  status_flip:               { label: "Đảo trạng thái",     group: "Realm",        vi: "Sống/chết/mất tích đảo chiều, cần evidence rất mạnh." },
  relationship_conflict:     { label: "Quan hệ chéo",       group: "Relationship", vi: "Cùng cặp người có 2 quan hệ mâu thuẫn." },
  mutex_warn:                { label: "Vi phạm loại trừ",   group: "Relationship", vi: "Cha + con cùng người — không hợp lệ." },
  family_blood_break:        { label: "Vỡ huyết thống",     group: "Relationship", vi: "Đột nhiên thay quan hệ huyết thống đã canonical." },
  map_coordinate_conflict:   { label: "Toạ độ mâu thuẫn",   group: "Map",          vi: "Toạ độ AI suy luận lệch canonical." },
  canonical_overwrite:       { label: "Ghi đè canonical",   group: "Canonical",    vi: "Thay đổi sẽ overwrite dữ liệu đã duyệt." },
  high_impact_inference:     { label: "Suy luận impact cao", group: "Canonical",   vi: "Suy luận sẽ kéo theo nhiều bucket khác cập nhật." },
  ambiguous_canonical_target:{ label: "Đích mơ hồ",         group: "Identity",     vi: "Không rõ alias này thuộc về ai." },
  missing_evidence:          { label: "Thiếu bằng chứng",   group: "Canonical",    vi: "Không tìm thấy đoạn nguồn xác nhận." },
};

/** Luật 10 — AI debug event (append-only audit log) */
export type AiDebugEventKind = "extraction" | "verifier" | "merger" | "resolver" | "ai_ask" | "image";
export type AiDebugEventStatus = "success" | "parse_error" | "timeout" | "schema_violation" | "loop_cancelled" | "truncate_retry";

export type AiDebugEvent = {
  eventId: string;
  parentEventId?: string;
  ts: string;
  kind: AiDebugEventKind;
  status: AiDebugEventStatus;
  storyId: string;
  chapterNo?: number;
  template?: string;
  model: string;
  promptHash: string;
  promptPreview: string;
  responseRaw: string;
  responseParsed?: string;
  tokensIn: number;
  tokensOut: number;
  durationMs: number;
  costUsd: number;
  loopKey?: string;
  machineReasonCodes?: MachineReasonCode[];
  reviewerScore?: "up" | "down";
  reviewerTags?: string[];
  reviewerNote?: string;
  failReason?: string;
};

export const aiDebugEvents: AiDebugEvent[] = [
  {
    eventId: "ev_9012", ts: "2026-05-12 09:42:11", kind: "extraction", status: "success",
    storyId: "pham-nhan-tu-tien", chapterNo: 68, template: "full_enrichment",
    model: "google/gemini-2.5-pro", promptHash: "sha:7f3a…b2", promptPreview: "Trích xuất 14 bucket cho chương 68 …",
    responseRaw: '{ "characters":[…], "factions":[…], … }', responseParsed: "24 item · 7 bucket có dữ liệu",
    tokensIn: 8420, tokensOut: 1980, durationMs: 12400, costUsd: 0.034,
    machineReasonCodes: ["high_impact_inference"],
  },
  {
    eventId: "ev_9013", parentEventId: "ev_9012", ts: "2026-05-12 09:42:28", kind: "verifier", status: "success",
    storyId: "pham-nhan-tu-tien", chapterNo: 68, template: "full_enrichment",
    model: "google/gemini-2.5-pro", promptHash: "sha:8c1d…aa", promptPreview: "Verifier pass-2 cho 6 item rủi ro …",
    responseRaw: '{ "verdicts":[…] }', responseParsed: "5 confirm · 1 review",
    tokensIn: 4210, tokensOut: 720, durationMs: 8200, costUsd: 0.012,
  },
  {
    eventId: "ev_9014", ts: "2026-05-12 09:42:55", kind: "merger", status: "success",
    storyId: "pham-nhan-tu-tien", chapterNo: 68, model: "—", promptHash: "—",
    promptPreview: "Append add-only vào canonical placeholders.",
    responseRaw: "merged: 18 auto · 5 raw · 1 needs_human", tokensIn: 0, tokensOut: 0, durationMs: 110, costUsd: 0,
  },
  {
    eventId: "ev_8990", ts: "2026-05-12 09:31:02", kind: "extraction", status: "parse_error",
    storyId: "pham-nhan-tu-tien", chapterNo: 66, template: "full_enrichment",
    model: "google/gemini-3-flash-preview", promptHash: "sha:11ab…cc",
    promptPreview: "Trích xuất 14 bucket cho chương 66 …",
    responseRaw: '{ "characters":[ … ] // unterminated', tokensIn: 8100, tokensOut: 2050, durationMs: 17800, costUsd: 0.011,
    failReason: "JSON parse: Unexpected end of input ở vị trí 8190 (gần token 'characters')",
    machineReasonCodes: ["missing_evidence"],
  },
  {
    eventId: "ev_8991", parentEventId: "ev_8990", ts: "2026-05-12 09:31:21", kind: "extraction", status: "truncate_retry",
    storyId: "pham-nhan-tu-tien", chapterNo: 66, template: "full_enrichment",
    model: "google/gemini-3-flash-preview", promptHash: "sha:11ab…cd",
    promptPreview: "Retry với shrink 24k → 16k (truncate ladder bước 2/5)",
    responseRaw: "(đang chờ kết quả)", tokensIn: 6200, tokensOut: 0, durationMs: 0, costUsd: 0,
  },
  {
    eventId: "ev_8870", ts: "2026-05-12 02:48:11", kind: "verifier", status: "loop_cancelled",
    storyId: "pham-nhan-tu-tien", chapterNo: 95, template: "relationship_enrichment",
    model: "openai/gpt-5", promptHash: "sha:abcd…01",
    promptPreview: "Re-verify romance signal Nam Cung Uyển → Hàn Lập …",
    responseRaw: "verdict=review (lần 3/3)", tokensIn: 3800, tokensOut: 420, durationMs: 26000, costUsd: 0.041,
    loopKey: "verifier-reject:romance_signal:nam-cung-uyen→han-lap",
    failReason: "Verifier reject cùng lý do 3 lần — Loop Detector huỷ tự động (Luật 7).",
    machineReasonCodes: ["high_impact_inference"],
  },
  {
    eventId: "ev_8801", ts: "2026-05-12 02:31:00", kind: "verifier", status: "success",
    storyId: "pham-nhan-tu-tien", chapterNo: 62, template: "relationship_enrichment",
    model: "openai/gpt-5", promptHash: "sha:abcd…02", promptPreview: "Re-verify romance signal …",
    responseRaw: "verdict=confirm", tokensIn: 3500, tokensOut: 380, durationMs: 24000, costUsd: 0.039,
  },
  {
    eventId: "ev_8650", ts: "2026-05-11 22:31:02", kind: "extraction", status: "success",
    storyId: "pham-nhan-tu-tien", chapterNo: 51, template: "location_enrichment",
    model: "google/gemini-2.5-pro", promptHash: "sha:55ef…99",
    promptPreview: "Suy luận toạ độ cho Việt Quốc …",
    responseRaw: '{ "mapNodes":[{ "name":"Việt Quốc", "coordinateType":"ai_inferred", "confidence":0.61 }] }',
    tokensIn: 5102, tokensOut: 720, durationMs: 21000, costUsd: 0.024,
    machineReasonCodes: ["map_coordinate_conflict"],
  },
  {
    eventId: "ev_8500", ts: "2026-05-11 18:14:00", kind: "ai_ask", status: "success",
    storyId: "pham-nhan-tu-tien", model: "google/gemini-3-flash-preview",
    promptHash: "sha:qa01…ff", promptPreview: "Hàn Lập gặp Nam Cung Uyển ở chương nào?",
    responseRaw: "Chương 178 — gặp tại Hoàng Phong Cốc khi …", tokensIn: 920, tokensOut: 180,
    durationMs: 3200, costUsd: 0.001, reviewerScore: "up", reviewerTags: ["good_citation"],
  },
  {
    eventId: "ev_8420", ts: "2026-05-11 14:22:18", kind: "image", status: "schema_violation",
    storyId: "pham-nhan-tu-tien", model: "google/gemini-3-flash-image-preview",
    promptHash: "sha:img01…", promptPreview: "Portrait Hàn Lập canonical (stable traits)",
    responseRaw: "policy_block: safety filter (false positive)", tokensIn: 0, tokensOut: 0,
    durationMs: 4100, costUsd: 0.008, failReason: "Image API trả violation — chưa qua được safety filter.",
    reviewerScore: "down", reviewerTags: ["hallucination"], reviewerNote: "Cần thử model khác.",
  },
];

/** Luật 7 — sự kiện loop detection cho flow */
export type LoopEvent = {
  loopKey: string;
  loopKind: "verifier_reject" | "missing_evidence" | "schema_invalid" | "no_progress" | "ratelimit";
  level: "warning" | "critical";
  reason: string;
  count: number;
  threshold: number;
};

/** Luật 15 — truncate recovery state */
export type TruncateRecovery = {
  chapter: number;
  ladder: number[];   // ví dụ [32000, 24000, 16000, 8000, 4000]
  currentStep: number; // 0-indexed
  floorHit: boolean;
};

/** Luật 16 — provisional entity (chưa lộ danh chính thức) */
export type ProvisionalEntity = {
  id: string;
  storyId: string;
  descriptorTrigger: string;
  appearance?: string;
  actions: string[];
  suspicionTags: string[];
  firstSeenChapter: number;
  lastSeenChapter: number;
  isRevealed: boolean;
  mergeProposal?: {
    realEntityId: string;
    realEntityName: string;
    claimKind: "true_name" | "disguise" | "impersonation" | "reincarnation";
    confidence: number;
    revealedAtChapter: number;
  };
};

export const provisionalEntities: ProvisionalEntity[] = [
  {
    id: "prov_001", storyId: "pham-nhan-tu-tien",
    descriptorTrigger: "Hắc bào lão giả",
    appearance: "áo choàng đen, đeo mặt nạ đồng",
    actions: ["xuất hiện ở Quảng trường Thái Nam", "ra tay với 3 đệ tử Hoàng Phong Cốc"],
    suspicionTags: ["disguise", "high_realm"],
    firstSeenChapter: 92, lastSeenChapter: 95, isRevealed: true,
    mergeProposal: { realEntityId: "han-lap", realEntityName: "Hàn Lập",
      claimKind: "disguise", confidence: 0.74, revealedAtChapter: 96 },
  },
  {
    id: "prov_002", storyId: "pham-nhan-tu-tien",
    descriptorTrigger: "Nữ tử áo lục",
    appearance: "áo lục, tay cầm phất trần",
    actions: ["đứng quan sát từ xa ở Hoàng Phong Sơn"],
    suspicionTags: ["recurring"],
    firstSeenChapter: 88, lastSeenChapter: 94, isRevealed: false,
  },
];

/** Luật 12 — cross-link đề xuất (reincarnation/disguise/post-death body) */
export type CrossLinkProposal = {
  id: string;
  storyId: string;
  aId: string; aName: string;
  bId: string; bName: string;
  kind: "reincarnation" | "disguise" | "impersonation" | "post_death_body";
  fromChapter: number;
  toChapter?: number;
  revealedAtChapter: number;
  evidenceQuote: string;
  needsApproval: boolean;
  confidence: number;
};

export const crossLinkProposals: CrossLinkProposal[] = [
  {
    id: "cl_001", storyId: "pham-nhan-tu-tien",
    aId: "han-lap", aName: "Hàn Lập",
    bId: "prov_001", bName: "Hắc bào lão giả",
    kind: "disguise", fromChapter: 92, toChapter: 95, revealedAtChapter: 96,
    evidenceQuote: "Hàn Lập tháo mặt nạ đồng xuống, lộ ra khuôn mặt quen thuộc …",
    needsApproval: true, confidence: 0.74,
  },
];

/** Map (gán cứng cho mock) machineReasonCode lên ReviewItem hiện hữu */
export function reasonOf(item: ReviewItem): MachineReasonCode {
  switch (item.itemType) {
    case "faction_membership": return "high_impact_inference";
    case "alias": return "ambiguous_canonical_target";
    case "romance_signal": return "relationship_conflict";
    case "visual_trait": return "visual_trait_conflict";
    case "map_coord": return "map_coordinate_conflict";
    case "cultivation_event": return "high_impact_inference";
    case "relationship_change": return "relationship_conflict";
    case "canonical_create": return "canonical_overwrite";
    default: return "high_impact_inference";
  }
}

/** Mock: gắn loop event + truncate recovery cho 1 vài flow */
export const flowLoopEvents: Record<string, LoopEvent[]> = {
  flow_205: [{
    loopKey: "verifier-reject:romance_signal:nam-cung-uyen→han-lap",
    loopKind: "verifier_reject", level: "critical",
    reason: "Verifier reject cùng lý do 3 lần — đã bị Loop Detector huỷ tự động.",
    count: 3, threshold: 3,
  }],
  flow_201: [{
    loopKey: "missing-evidence:identity_claims:ch68",
    loopKind: "missing_evidence", level: "warning",
    reason: "identity_claims thiếu evidence ở 2 chương liên tiếp.",
    count: 2, threshold: 3,
  }],
};

export const flowTruncateRecovery: Record<string, TruncateRecovery> = {
  flow_201: { chapter: 66, ladder: [32000, 24000, 16000, 8000, 4000], currentStep: 1, floorHit: false },
};

/** Tổng số item review nhóm theo reason (cho badge tab) */
export function groupReviewsByReason(items: ReviewItem[]) {
  const map = new Map<MachineReasonCode, ReviewItem[]>();
  for (const it of items) {
    const r = reasonOf(it);
    if (!map.has(r)) map.set(r, []);
    map.get(r)!.push(it);
  }
  return map;
}
