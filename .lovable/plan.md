# Đưa AI Hub (pipeline) về hẳn trong Admin

Hiểu đúng yêu cầu: hiện tại `AI Hub` đang sống ở route công khai `/story/$slug/ai` (link "AI Hub · Admin" nằm trên thanh nav Atlas mà bất kỳ ai cũng thấy). Trang `/admin/ai` chỉ là một bảng "chọn truyện" rồi điều hướng ngược ra ngoài `/story/$slug/ai`. Đây là chỗ lệch — pipeline/flows/duyệt/sinh ảnh là tác vụ admin, không nên nằm trong layout đọc truyện.

## Mục tiêu

1. Toàn bộ AI Hub (pipeline runner, flows, review, gen ảnh, models, templates, runs, token, QA) chỉ truy cập được trong `/admin`.
2. Bỏ tab "AI Hub · Admin" khỏi thanh nav Atlas công khai và bỏ link điều hướng ra ngoài.
3. `/admin/ai` trở thành chính trang pipeline, không phải trang chuyển hướng.

## Thay đổi cụ thể

### 1. Tách logic AI Hub thành component dùng chung

- Tạo `src/components/aiHub/AIHubWorkspace.tsx`:
  - Nhận prop `slug: string` (bắt buộc) và render toàn bộ UI hiện đang ở `story.$slug.ai.tsx` (tabs, sidebar, flows panel, review, gen panels, …).
  - Chuyển toàn bộ logic + sub-components (`FlowsPanel`, `FlowBuilder`, `ReviewPanel`, các panel khác) từ `story.$slug.ai.tsx` sang đây.
  - Bỏ phần "Quản trị nội dung" trong sidebar (link `/admin/stories`, `/admin/upload`, `/admin/translate`) vì giờ đã nằm sẵn trong khung admin.

### 2. Route admin trở thành nơi chạy pipeline thực sự

- `src/routes/admin.ai.tsx`: giữ vai trò "chọn truyện" khi chưa có slug.
- Tạo `src/routes/admin.ai.$slug.tsx`:
  - Lấy slug từ params, render `<AIHubWorkspace slug={slug} />` bên trong layout admin.
  - Có breadcrumb / nút "Đổi truyện" quay lại `/admin/ai`.
- Cập nhật `admin.ai.tsx`: card chọn truyện link sang `/admin/ai/$slug` thay vì `/story/$slug/ai`.

### 3. Gỡ AI Hub khỏi vùng công khai

- `src/routes/story.$slug.ai.tsx`: thay bằng route guard mỏng — redirect sang `/admin/ai/$slug` (giữ file để không vỡ link cũ, nhưng không còn UI riêng).
- `src/components/AppShell.tsx`:
  - Bỏ entry `{ to: "/story/$slug/ai", label: "AI Hub · Admin", … }` khỏi `atlasNav`.
  - Bỏ luôn nhánh styling `admin` trong nav vì không còn item admin nào ở đây.
  - Giữ nguyên nút "Admin" góc phải (đã trỏ `/admin`).

### 4. Dọn dẹp navigation phụ

- `src/routes/admin.index.tsx`: card "AI Hub" trỏ `/admin/ai` (giữ nguyên — vẫn đúng).
- `src/routes/admin.tsx`: mục NAV "AI Hub" trỏ `/admin/ai` (giữ nguyên).
- `src/components/aiHub/GenPanels.tsx`: nếu có link nội bộ trỏ `/story/$slug/ai` thì đổi sang `/admin/ai/$slug` (kiểm tra khi triển khai).

## Cấu trúc route sau khi đổi

```text
/admin
  /admin/ai                → chọn truyện (KPIs + danh sách)
  /admin/ai/$slug          → AI Hub workspace (pipeline, flows, review, gen…)
  /admin/stories, /upload, /translate  → không đổi
/story/$slug/ai            → redirect → /admin/ai/$slug (back-compat)
/story/$slug/...           → các trang đọc/Atlas, KHÔNG còn tab AI Hub
```

## Ghi chú kỹ thuật

- File `story.$slug.ai.tsx` rất dài (≈2165 dòng). Khi tách, di chuyển toàn bộ sang `AIHubWorkspace.tsx` thay vì copy — tránh trùng lặp. File route cũ chỉ còn:
  ```tsx
  export const Route = createFileRoute("/story/$slug/ai")({
    beforeLoad: ({ params }) => {
      throw redirect({ to: "/admin/ai/$slug", params: { slug: params.slug } });
    },
  });
  ```
- `routeTree.gen.ts` tự sinh, không sửa tay; chỉ cần đảm bảo tên file `admin.ai.$slug.tsx` đúng convention.
- Không thêm/đổi business logic — chỉ là tái cấu trúc vị trí + bỏ entry nav công khai.
