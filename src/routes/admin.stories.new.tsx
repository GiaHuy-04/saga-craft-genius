import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { adminStore } from "@/stores/adminStore";

export const Route = createFileRoute("/admin/stories/new")({
  component: NewStory,
});

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function NewStory() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugDirty, setSlugDirty] = useState(false);
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [genres, setGenres] = useState("");
  const [cover, setCover] = useState("");
  const [status, setStatus] = useState<"ongoing" | "completed">("ongoing");
  const [error, setError] = useState("");

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-6 py-8">
      <Link
        to="/admin/stories"
        className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-3.5" /> Quay lại danh sách
      </Link>

      <div>
        <h1 className="font-display text-2xl font-semibold">Tạo truyện mới</h1>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          Khai metadata cơ bản. Sau khi tạo bạn có thể nạp chương từ văn bản hoặc folder.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (!title.trim() || !slug.trim() || !author.trim() || !description.trim()) {
            setError("Vui lòng điền các trường bắt buộc.");
            return;
          }
          try {
            adminStore.createStory({
              slug: slug.trim(),
              title: title.trim(),
              author: author.trim(),
              description: description.trim(),
              genres: genres.split(",").map((g) => g.trim()).filter(Boolean),
              cover: cover.trim(),
              status,
            });
            navigate({ to: "/admin/stories/$slug", params: { slug: slug.trim() } });
          } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
          }
        }}
        className="space-y-4 rounded-lg border border-border bg-panel/40 p-5"
      >
        <Field label="Tên truyện *">
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugDirty) setSlug(slugify(e.target.value));
            }}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-[12.5px]"
            placeholder="VD: Phàm Nhân Tu Tiên"
          />
        </Field>
        <Field label="Slug *" hint="Đường dẫn URL, viết liền có dấu gạch.">
          <input
            value={slug}
            onChange={(e) => {
              setSlug(slugify(e.target.value));
              setSlugDirty(true);
            }}
            className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-[12px]"
            placeholder="pham-nhan-tu-tien"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tác giả *">
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-[12.5px]"
            />
          </Field>
          <Field label="Trạng thái">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "ongoing" | "completed")}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-[12.5px]"
            >
              <option value="ongoing">Đang ra</option>
              <option value="completed">Hoàn thành</option>
            </select>
          </Field>
        </div>
        <Field label="Thể loại" hint="Phân tách bằng dấu phẩy.">
          <input
            value={genres}
            onChange={(e) => setGenres(e.target.value)}
            placeholder="Tu tiên, Huyền huyễn, Phiêu lưu"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-[12.5px]"
          />
        </Field>
        <Field label="Ảnh bìa (URL)">
          <input
            value={cover}
            onChange={(e) => setCover(e.target.value)}
            placeholder="https://…"
            className="w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-[12px]"
          />
        </Field>
        <Field label="Mô tả *">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-[12.5px]"
          />
        </Field>

        {error && (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-[11.5px] text-destructive">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Link
            to="/admin/stories"
            className="rounded-md border border-border px-4 py-2 text-[12px] font-medium text-muted-foreground hover:text-foreground"
          >
            Huỷ
          </Link>
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground hover:brightness-110"
          >
            Tạo truyện
          </button>
        </div>
      </form>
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
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
        {hint && <span className="text-[10px] text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </label>
  );
}
