
# Thiết kế lại Trung tâm AI — bám AGENTS.md v3

Mục tiêu: người dùng (không phải coder) **luôn biết 3 điều**:
1. AI đang làm gì (chạy gì, ở chương nào, dùng model nào, vì sao).
2. Mỗi quyết định họ bấm sẽ thay đổi cái gì (consequences + reject means).
3. Cái gì AI tự quyết, cái gì cần họ duyệt, và **tại sao** lại cần duyệt.

## 1. Cấu trúc mới của trang `/admin/ai/$slug`

Thay vì 1 panel `FlowsPanel` lớn, chia thành **4 trục công việc** — mỗi trục bám luật khác nhau trong AGENTS.md:

```text
┌──────────────────────────────────────────────────────────────┐
│ Header: tên truyện · chương đã enrich · trust score · cost   │
├──────────────────────────────────────────────────────────────┤
│ 4 Tab chính:                                                 │
│  [1] Luồng AI       — operation (Luật 7,11,15)               │
│  [2] Hàng chờ duyệt — admin gate + item review (Luật 5,10)   │
│  [3] Nhật ký AI     — audit/debug log (Luật 10)              │
│  [4] Mẫu & Chính sách — template + policy gate (Luật 13,16)  │
└──────────────────────────────────────────────────────────────┘
```

## 2. Tab 1 — Luồng AI (operation view)

Mục đích: trả lời "AI đang làm gì cho truyện này?".

Bố cục:
- **Hero card "Đang chạy ngay bây giờ"**: chương hiện tại, template, model, thread `[2/4]`, progress bar, tokens/min, ETA, nút Pause/Stop ngay.
- **Định nghĩa 3 trạng thái** (collapsible, lần đầu mở sẵn):
  - *Run status* = AI có chạy không? (operational)
  - *Admin gate* = kế hoạch có cần admin gật đầu không? (chỉ khi $$$, model đắt, ghi đè canonical — Luật 7 không budget cứng, chỉ cảnh báo)
  - *Item review* = dữ liệu AI tạo có cần người duyệt không? (Luật 5)
- **Sub-tabs theo bucket**: `Đang chạy` · `Chờ admin duyệt` · `Tạm dừng` · `Thất bại` · `Hoàn tất` · `Nháp` (mỗi tab có count).
- **Flow card** thiết kế lại với 4 khối thông tin tách bạch:
  1. **Đang làm gì** — step hiện tại + model + chương + template
  2. **Đa luồng** — `runGroupId` · thread `[2/4]` · concurrency · throughput/min (Luật 7)
  3. **Tiến độ bền vững** — `lastCompletedChapter` (đọc từ "DB"), không phải React state (Luật 7)
  4. **Đẩy đi đâu** — `N item → Hàng chờ duyệt` (link sang tab 2) + `M event → Nhật ký AI` (link tab 3)
- **Cảnh báo loop** (Luật 7): nếu mock flow có `loopWarning` → banner vàng "Verifier reject cùng lý do 2 lần — đang theo dõi". `loopCritical` → banner đỏ + auto-cancel + link sang Nhật ký AI filter theo `loopKey`.
- **Truncate recovery** (Luật 15): nếu chương fail `done_reason=length` → hiện ladder shrink `32k→24k→16k...` và chương đang retry.

Nút action chỉ hiện đúng theo bucket:
- `running` → Pause / Stop / Mở log
- `awaiting_approval` → Duyệt & chạy / Sửa kế hoạch / Huỷ (kèm lý do gate)
- `paused` → Tiếp tục / Sửa / Huỷ
- `failed` → Xem lỗi / Chạy lại từ chương N / Đổi model
- `done` → Xem báo cáo / Clone

## 3. Tab 2 — Hàng chờ duyệt (review queue)

Mục đích: trả lời "Cái gì AI không tự quyết được, cần tôi xem?".

Phân nhóm theo `machineReasonCode` (Luật 5, 10):
- **Identity** (`identity_split`, `descriptor_name`, `provisional_reveal`) — Luật 2, 12, 16
- **Visual** (`transient_leak`, `visual_trait_conflict`) — Luật 1 (chống tham lam stable vs transient)
- **Realm/Status** (`realm_regression`, `status_flip`) — Luật 6
- **Relationship** (`relationship_conflict`, `mutex_warn`, `family_blood_break`) — Luật 13
- **Map** (`map_coordinate_conflict`)
- **Canonical overwrite** (impact cao)

Mỗi item review hiển thị:
```text
┌────────────────────────────────────────────┐
│ [Loại] [Lý do máy] [Confidence] [Impact]   │
├────────────────────────────────────────────┤
│ Evidence (verbatim, không cắt):            │
│   "..."  — Ch.60 §4                        │
│                                            │
│ AI đề xuất:                                │
│   Append faction_memberships(...)          │
│                                            │
│ Nếu duyệt:                                 │
│   • Hồ sơ Hàn Lập +1 affiliation           │
│   • Graph +1 cạnh fellow_sect              │
│                                            │
│ Nếu từ chối:                               │
│   • Giữ raw evidence, không update         │
│                                            │
│ [Duyệt] [Từ chối] [Hoãn] [Mở evidence drawer]│
└────────────────────────────────────────────┘
```

Có **bulk action** nhưng giới hạn — chỉ cho phép bulk-approve trong cùng `machineReasonCode` + confidence ≥ 0.85 (chống click loạn).

Phân biệt với **Admin gate** ở tab 1:
- Admin gate = duyệt **kế hoạch chạy** (trước khi tốn token).
- Review queue = duyệt **kết quả** (sau khi đã chạy, AI không tự quyết).

## 4. Tab 3 — Nhật ký AI (audit log — Luật 10)

Mục đích: debug + transparency. Append-only.

- Filter: `kind` (extraction/verifier/merger/resolver/ai_ask/image), `status` (success/parse_error/timeout/loop_cancelled), `model`, `loopKey`, `template`, chapter range, time range.
- Mỗi row: timestamp · kind · status badge · chapter · model · tokens · duration · cost · `parentEventId` (tree).
- Click row → drawer hiển thị: promptHash, promptText (hoặc link file nếu >64KB), responseRaw, responseParsed, machineReasonCodes, lý do fail.
- **Manual review**: thumbs up/down + tag chips (`good_citation`, `hallucination`, `transient_leak`, `identity_split`, ...) + note tiếng Việt → feed về benchmark.
- Banner đỏ trên cùng nếu có `loop_critical` chưa giải quyết, kèm direct link filter.

## 5. Tab 4 — Mẫu & Chính sách

Mục đích: quản lý 14 atomic template + policy gate.

- Bảng template hiện có (giữ nguyên), thêm cột "Đã chạy / tổng chương" + "Coverage gap" (chương nào còn thiếu field nào).
- **Policy gate visualizer** (Luật 5 + 13): hiển thị sơ đồ phân nhánh
  ```text
  Item ── confidence ≥ 0.85? ──no──→ needs_human
              │yes
              ↓
        sourceSupport=direct? ──no──→ publish_with_label
              │yes
              ↓
        valueLevel ≤ profile? ──no──→ raw_only
              │yes
              ↓
        auto_publish
  ```
- **Preset chạy nhanh** (giữ workflowPresets hiện có) nhưng làm rõ:
  - `combined_json` = **1 prompt → 14 bucket trong 1 envelope** (không phải đa luồng, Luật 7 cheatsheet)
  - `parallel` = chia shard chương, nhiều worker chạy song song (đa luồng thật)
  - `sequential` = từng template lần lượt

## 6. Thay đổi schema / mock data (`src/data/aiPipeline.ts`)

Thêm field để mock đúng các luật còn thiếu:

```ts
// Luật 7 — đa luồng
AIFlow.runGroupId?: string
AIFlow.threadIndex?: number
AIFlow.threadTotal?: number
AIFlow.templateRunMode?: "combined" | "sequential"
AIFlow.lastCompletedChapter?: number   // "đọc từ DB"
AIFlow.sourceHashSkipCount?: number

// Luật 7 — loop detection
AIFlow.loopEvents?: { loopKey; loopKind; level: "warning"|"critical"; reason; count }[]

// Luật 15 — truncate recovery
AIFlow.truncateRecovery?: { chapter; ladder: number[]; currentStep: number; floorHit: boolean }

// Luật 10 — audit log
type AiDebugEvent = { eventId; kind; status; storyId; chapterNo?; template?; model; promptHash; tokensIn; tokensOut; durationMs; costUsd; loopKey?; parentEventId?; machineReasonCodes?: string[]; reviewerScore?; reviewerTags?: string[] }
export const aiDebugEvents: AiDebugEvent[] = [ ... ~12 rows mock với đủ status ]

// Luật 16 — provisional entity (review queue mới)
type ProvisionalEntity = { id; descriptorTrigger; appearance?; actions: string[]; suspicionTags: string[]; mergeProposal?: { realEntityId; claimKind: "true_name"|"disguise"|"impersonation"; confidence } }

// Luật 12 — cross-link
type CrossLinkProposal = { a; b; kind: "reincarnation"|"disguise"|"impersonation"|"post_death_body"; fromChapter; toChapter?; revealedAtChapter; needsApproval: boolean }
```

Mỗi item review nhận thêm:
```ts
ReviewItem.machineReasonCode: string  // map sang group ở tab 2
ReviewItem.evidenceRefs: { kind: "m"|"ge"|"me"|"pe"; chapterNo; paragraphIndex }[]
```

## 7. UX nhỏ nhưng quan trọng

- **Tooltip mọi badge**: hover lên `loopKey` / `runGroupId` / `machineReasonCode` đều có tooltip giải thích nghĩa tiếng Việt.
- **Confirm dialog** mọi thao tác phá huỷ (Stop, Reject hàng loạt, Huỷ flow): liệt kê chính xác cái gì bị động vào, cái gì giữ nguyên (Luật 5 — `token_usage` và `ai_debug_events` không bao giờ xoá).
- **Banner story-level** nếu story `displayStatus='hidden'` (Luật 5.1) — không cho chạy flow mới, chỉ cho restore.
- **Empty states** tiếng Việt thân thiện, không tiếng Anh kỹ thuật.

## 8. File sẽ chạm

- `src/data/aiPipeline.ts` — thêm types + mock cho 4 luật thiếu (audit, loop, truncate, provisional, cross-link).
- `src/routes/admin.ai.$slug.tsx` — refactor thành 4 tab + 4 panel con.
- `src/components/aiHub/FlowCard.tsx` (mới) — card flow với 4 khối info.
- `src/components/aiHub/ReviewQueue.tsx` (mới) — grouped by machineReasonCode.
- `src/components/aiHub/AuditLog.tsx` (mới) — table + drawer.
- `src/components/aiHub/PolicyGateDiagram.tsx` (mới) — SVG nhỏ minh hoạ.
- Giữ nguyên `GenPanels.tsx` (đã sửa lần trước).

## 9. Phạm vi KHÔNG làm trong lần này

- Không gọi AI thật — toàn bộ vẫn mock.
- Không đụng schema DB / backend.
- Không sửa các tab khác của admin (`stories`, `upload`, `translate`).

Bạn duyệt plan để tôi triển khai, hoặc bảo tôi cắt/thêm phần nào.
