## 1. Vấn đề hiện tại (vì sao bạn confused)

Trong code đang trộn **3 khái niệm khác nhau** vào cùng các tag "chờ duyệt / đã duyệt":

| # | Khái niệm | Vai trò thực sự | Hiện đang hiển thị thế nào |
|---|---|---|---|
| A | **Trạng thái chạy** của flow | đang chạy / tạm dừng / hoàn tất / lỗi | tag "đang chạy", "tạm dừng"… ✅ ổn |
| B | **Cổng duyệt flow** (duyệt *kế hoạch* trước khi tốn tiền chạy) | flow tốn budget cao hoặc động vào canonical → cần admin OK trước khi khởi chạy | tag "chờ duyệt / đã duyệt" ❌ mơ hồ, không nói rõ duyệt cái gì |
| C | **Hàng đợi item cần người** (`needs_human` từ Policy gate) | từng *item* AI không tự quyết được (mâu thuẫn, rủi ro cao, thiếu evidence) | đang lẫn vào panel duyệt chung ❌ |

→ Phải tách hẳn 3 thứ này. Phê duyệt flow ≠ phê duyệt item ≠ trạng thái chạy.

## 2. Nguyên tắc thiết kế

1. **AI tự quyết hết** mọi thứ thoả: confidence ≥ ngưỡng, không xung đột canonical, valueLevel ≤ profile → `auto_publish`.
2. **Chỉ đẩy người** khi: mâu thuẫn dữ liệu cũ, ambiguous canonical target, high-impact inference, visual/map/relationship conflict, thiếu evidence.
3. **Flow chạy không cần duyệt** mặc định. Chỉ yêu cầu duyệt khi: budget > ngưỡng, ghi đè canonical đã approve, hoặc dùng model đắt (GPT-5 / Pro-image).
4. Mỗi tag/nút trên UI phải trả lời được câu "duyệt cái gì, ai duyệt, hệ quả gì".

## 3. Mô hình trạng thái mới (Flow + Item)

### 3a. Flow lifecycle (1 chiều)

```text
        ┌─ (cần duyệt?) ─┐
draft ──┤   no           ├──> queued ──> running ──> done
        │                │       │           │
        │   yes          ▼       ▼           ▼
        └─────────> awaiting_approval     paused / failed
                         │                    │
                  approve│  reject            │ resume
                         ▼                    │
                       queued <───────────────┘
```

Field mới: `runStatus` (draft/awaiting_approval/queued/running/paused/done/failed) — **thay cho `status` + `approval` đang trộn lẫn**.

### 3b. Item lifecycle (chạy song song với flow)

```text
extracted ─> verified ─> policy_gate ─┬─> auto_published
                                      ├─> published_with_label
                                      ├─> raw_only
                                      ├─> dropped
                                      └─> needs_human ─> review queue ─┬─> approved
                                                                       └─> rejected
```

Đây là chỗ DUY NHẤT con người duyệt thường xuyên — và nó nằm trong **Review Queue**, không phải trong card Flow.

## 4. Bảng điều phối Luồng AI (layout mới)

```text
┌─────────────────────────────────────────────────────────────────┐
│ Tabs:  [Đang chạy] [Hàng đợi] [Chờ duyệt flow] [Lịch sử] [Mẫu] │
├─────────────────────────────────────────────────────────────────┤
│ KPI:  3 đang chạy · 14 chương/giờ · $1.42/$2.50 · 7 item chờ   │
├─────────────────────────────────────────────────────────────────┤
│ ┌─ flow_201 · Enrichment 60→70 ──────── [Tạm dừng] [Sửa] ────┐ │
│ │ ▶ đang chạy · ch 68/11 · ETA 5:12 · 0.9 ch/phút · 2 worker │ │
│ │                                                             │ │
│ │ Pipeline:  select → preflight → extract → verify → gap-fill │ │
│ │            → resolve → merge → policy                       │ │
│ │ Hiện ở:    ◉ verify (gemini-2.5-pro, template: scenes)      │ │
│ │                                                             │ │
│ │ Templates (14, chạy combined_json):                         │ │
│ │   ✓ character 7/11    ◐ scenes 5/11 (2 thiếu trường)       │ │
│ │   ✓ faction 7/11      ◐ identity_claims 4/11 (5 thiếu)     │ │
│ │   …                                                         │ │
│ │                                                             │ │
│ │ Output → Review queue: 3 item chờ người duyệt  [Xem →]     │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Ý nghĩa từng tag (gắn tooltip):

| Tag | Nghĩa chính xác |
|---|---|
| `đang chạy` | Worker đang xử lý — có thể Tạm dừng / Dừng hẳn |
| `tạm dừng` | Người dùng pause — bấm Tiếp tục để chạy lại từ chương đang dở |
| `chờ duyệt flow` | Flow này tốn $$$ / ghi đè canonical → admin phải OK kế hoạch trước khi chạy |
| `hoàn tất` | Mọi chương đã enrich xong; item rủi ro (nếu có) đã đẩy vào Review Queue |
| `thất bại` | Lỗi không tự phục hồi (429, model error) — cần can thiệp |
| `3 item chờ` (trong card) | Số item `needs_human` flow này đã đẩy ra — **đây mới là phê duyệt item** |

### Vì sao có "các tag template chọn"?

Đây là **templates** (loại dữ liệu extract) được chọn cho flow này. Mỗi template = 1 bucket JSON (character / faction / map…). `combined_json` nghĩa là gộp 14 bucket vào 1 request thay vì gọi 14 lần (rẻ hơn). Mỗi template có progress riêng vì AI có thể trả về thiếu trường ở template này, đủ ở template khác → cần gap-fill.

### Chạy song song hoạt động thế nào?

- **Cấp flow**: nhiều flow chạy đồng thời (mỗi flow là 1 worker pool).
- **Cấp chương trong flow**: `concurrency = N` chương cùng lúc.
- **Cấp template trong chương**: nếu `executionMode = combined_json` → 1 prompt cho 14 template; nếu `parallel` → 14 request song song; `sequential` → tuần tự theo dependency.

UI cần hiển thị: số worker, throughput chương/phút, ETA, concurrency.

## 5. Chỗ "Phê duyệt" còn lại — chỉ 2 chỗ

1. **Duyệt FLOW** (trước khi chạy) — chỉ khi:
   - `budgetUsd > threshold` (vd > $1)
   - dùng model đắt (gpt-5, pro-image)
   - scope ghi đè canonical đã approved trước đó

   UI: Tab "Chờ duyệt flow" riêng, không lẫn với "đang chạy". Nút: **Duyệt & chạy** / **Từ chối** / **Sửa kế hoạch**.

2. **Duyệt ITEM** (sau khi chạy) — tab "Hàng đợi" / Review queue. Mỗi item kèm: evidence, exact source text, hệ quả nếu approve, hệ quả nếu reject. Đây là chỗ duyệt 99% thời gian.

→ Card flow **không có nút "Duyệt & chạy"** trừ khi flow đang ở `awaiting_approval`. Flow của `flow_202` (sinh ảnh) sẽ chuyển sang tab "Chờ duyệt flow" vì dùng model gpt-image-pro & ghi vào canonical portrait.

## 6. Thay đổi cụ thể trong code

### Data (`src/data/aiPipeline.ts`)
- Bỏ field `approval` ("đã duyệt / chờ duyệt") khỏi `AIFlow`.
- Đổi `status` thành `runStatus`: `"draft" | "awaiting_approval" | "queued" | "running" | "paused" | "done" | "failed"`.
- Thêm `requiresApproval: { reason: "budget" | "expensive_model" | "canonical_overwrite"; threshold?: number } | null`.
- Thêm `needsHumanCount: number` (số item flow đã đẩy ra review).
- Mock: chuyển `flow_202` sang `runStatus: "awaiting_approval"` với `requiresApproval.reason = "expensive_model"`.

### UI (`src/routes/admin.ai.$slug.tsx`)
- `FlowsPanel`: thêm tabs **Đang chạy · Hàng đợi item · Chờ duyệt flow · Lịch sử · Mẫu**.
- Trên mỗi card flow:
  - Hàng 1: chip `runStatus` + tên + nút phù hợp theo state (Pause/Resume/Stop/Sửa). KHÔNG có "Duyệt & chạy" trừ khi `awaiting_approval`.
  - Hàng "Hiện ở:" hiển thị step hiện tại + template + model.
  - Hàng "Output → Review queue: N item" với link sang Review.
- Trong tab "Chờ duyệt flow": card hiển thị **lý do cần duyệt** (budget $X > $1, hoặc model expensive), bảng pre-flight ước tính chi phí, nút **Duyệt & chạy / Sửa / Từ chối**.
- Thêm tooltip ngôn ngữ người dùng cho mọi chip (giải thích nghĩa).
- Bỏ chip `approval` cũ ở các card không thuộc `awaiting_approval`.

### Review Queue
- Là tab "Hàng đợi item" — kéo `reviewItems` đã có sẵn, group theo flow nguồn (badge "từ flow_201").

## 7. Ngoài phạm vi (không làm lần này)
- Backend thực — vẫn là mock.
- Realtime websocket cập nhật progress — vẫn là static mock data.
- Sửa logic policy gate — chỉ sửa hiển thị & ngữ nghĩa, không đổi business rule.
