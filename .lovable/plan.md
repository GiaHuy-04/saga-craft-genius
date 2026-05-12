## Mục tiêu

Xây dựng workflow đầu-cuối cho web đọc truyện thông minh, kết nối 6 màn hình chính bằng routing và một thanh điều hướng dùng chung. Tạm thời dùng mock data (chưa bật Cloud), tập trung vào trải nghiệm và UI để bạn có thể "đi xuyên" toàn bộ luồng ngay.

## Workflow người dùng

```text
[Thư viện]  →  [Trang truyện]  →  [Trình đọc chương]
   │                │                  │  ↑
   │                │                  ▼  │ chọn từ/tên
   │                │            [AI Hỏi-Đáp Spoiler-safe]
   │                ▼
   │          [Hồ sơ nhân vật] ──► [Graph quan hệ] ──► [Bản đồ thế giới]
   │                                     ▲                   ▲
   └──────────── chuyển nhanh từ thanh điều hướng ───────────┘
```

## Các trang sẽ xây

1. `/` **Thư viện (Library)** — danh sách truyện dạng kệ sách, ô tìm kiếm, filter thể loại (Tiên hiệp / Huyền huyễn / Đô thị…), card có cover + tiến độ đọc + nút "Tiếp tục".
2. `/story/$slug` **Trang truyện** — cover lớn, mô tả, tiến độ, nút "Đọc tiếp / Bắt đầu", tab: Mục lục chương · Nhân vật chính · Địa điểm · AI tóm tắt arc.
3. `/story/$slug/read/$chapter` **Trình đọc** — bố cục 3 cột: chương bên trái (thu gọn được), nội dung giữa (typography đẹp, font size / theme sáng-tối / chiều rộng), panel phải "AI Companion": tóm tắt chương, nhân vật xuất hiện, địa điểm, từ khoá có thể click để mở nhanh hồ sơ. Khi bôi đen text → popover "Hỏi AI về đoạn này" (spoiler-safe theo chương hiện tại).
4. `/story/$slug/characters/$id` **Hồ sơ nhân vật** — avatar, cảnh giới hiện tại, timeline tiến triển, kỹ năng/pháp bảo, quan hệ, "AI dự đoán" (xác suất sống sót, cung bậc nhân vật, vai trò).
5. `/story/$slug/graph` **Graph quan hệ** — đồ thị d3-force-style (SVG): node = nhân vật, cạnh = quan hệ (sư phụ, kẻ thù, đồng môn…), filter theo arc, click node mở hồ sơ.
6. `/story/$slug/map` **Bản đồ thế giới** — màn hiện có, tích hợp vào workflow (giữ component `WorldMapView`).

Chia sẻ chung:
- `AppShell` với top nav: Thư viện · Truyện hiện tại · Đọc · Nhân vật · Graph · Bản đồ + nút "AI" mở Command Palette ở mọi nơi.
- `AICompanionDrawer` (sheet bên phải) toàn cục — ô chat hỏi tự do về truyện đang mở, có chip "spoiler tới chương X".

## Mock data

`src/data/stories.ts`: 1 truyện đầy đủ ("Phàm Nhân Tu Tiên" — Hàn Lập), 8–10 chương mẫu (vài đoạn văn mỗi chương), 6 nhân vật, 8 quan hệ, 7 địa điểm (đã có), 3 arc.
Cấu trúc dùng chung sau này dễ thay bằng dữ liệu từ Lovable Cloud + AI extractor.

## Kỹ thuật

- Routing TanStack Start, file-based: `src/routes/index.tsx` (library), `src/routes/story.$slug.tsx` (layout với Outlet), `src/routes/story.$slug.index.tsx`, `src/routes/story.$slug.read.$chapter.tsx`, `src/routes/story.$slug.characters.$id.tsx`, `src/routes/story.$slug.graph.tsx`, `src/routes/story.$slug.map.tsx`.
- Dùng lại design system đã có (Moonlight Archive). Thêm component: `AppShell`, `AICompanion` (drawer + popover), `RelationshipGraph` (SVG force-ish layout tĩnh được tính sẵn), `Reader`, `LibraryCard`, `CharacterCard`.
- Chưa gọi AI thật — phần "AI" trả lời từ mock map (`src/data/aiResponses.ts`). Sau khi bạn đồng ý bật **Lovable Cloud**, mình sẽ:
  - Tạo bảng `stories / chapters / characters / locations / relations`
  - Server function `ai-extract` (Lovable AI Gateway, `google/gemini-3-flash-preview`) tự fill nhân vật/địa điểm/timeline khi paste chương mới
  - Server function `ai-ask` cho ô chat (spoiler-safe: cắt context ≤ chương đang đọc)

## Sau khi bạn duyệt plan

Mình sẽ build toàn bộ 6 trang + AppShell + mock data trong một lượt. Bước tiếp theo (tuỳ chọn) là bật Lovable Cloud để chạy AI thật và lưu truyện.
