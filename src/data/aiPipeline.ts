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

export const templates: Template[] = [
  {
    id: "tpl_full",
    type: "full_enrichment",
    version: "1.4",
    fields: ["entityMentions", "entityFacts", "visualMentions", "factionMemberships", "cultivationEvents", "romanceSignals", "characterEncounters", "locationMentions", "worldMapEvents", "storyArcEvents"],
    description: "Full chapter intelligence — gửi toàn chương, trả tất cả buckets.",
    active: true,
  },
  {
    id: "tpl_char",
    type: "character_enrichment",
    version: "1.2",
    fields: ["aliases", "visualMentions", "timelineEvents", "skills", "artifacts"],
    description: "Tập trung vào nhân vật: alias mới, traits visual, timeline mốc lớn.",
    active: true,
  },
  {
    id: "tpl_faction",
    type: "faction_enrichment",
    version: "1.1",
    fields: ["factionMemberships", "leadership", "territoryEvents", "internalConflicts"],
    description: "Membership changes, promotion/demotion, lãnh thổ.",
    active: true,
  },
  {
    id: "tpl_cultivation",
    type: "cultivation_enrichment",
    version: "1.3",
    fields: ["realmTransitions", "techniques", "artifacts", "spiritRoot"],
    description: "Đột phá, công pháp mới, pháp bảo nhận được.",
    active: true,
  },
  {
    id: "tpl_relation",
    type: "relationship_enrichment",
    version: "1.2",
    fields: ["encounters", "romanceSignals", "timelineEvents", "labels"],
    description: "Quan hệ thay đổi theo thời gian — affinity/romance score derived sau.",
    active: true,
  },
  {
    id: "tpl_map",
    type: "location_enrichment",
    version: "1.0",
    fields: ["locationMentions", "coordinates", "routes", "territories"],
    description: "Map nodes, connections, coordinateType (canonical/ai_inferred/manual_curated).",
    active: false,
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
