import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, Plus, Search, Trash2 } from "lucide-react";
import { adminStore, useAdminStories } from "@/stores/adminStore";

export const Route = createFileRoute("/admin/stories/")({
  component: StoryList,
});

function StoryList() {
  const stories = useAdminStories();
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return stories;
    return stories.filter(
      (s) =>
        s.title.toLowerCase().includes(t) ||
        s.author.toLowerCase().includes(t) ||
        s.slug.includes(t),
    );
  }, [stories, q]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-6 py-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold">Truyện</h1>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Tổng {stories.length} bộ. Chọn để chỉnh sửa metadata, nhân vật, chương.
          </p>
        </div>
        <Link
          to="/admin/stories/new"
          className="flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-[12px] font-semibold text-primary-foreground hover:brightness-110"
        >
          <Plus className="size-3.5" /> Thêm truyện
        </Link>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-border bg-panel/60 px-3 py-2">
        <Search className="size-3.5 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm theo tên, tác giả hoặc slug…"
          className="flex-1 bg-transparent text-[12px] outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-panel/40">
        <table className="w-full text-[12px]">
          <thead className="bg-panel/60 text-left font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Truyện</th>
              <th className="px-3 py-2.5">Tác giả</th>
              <th className="px-3 py-2.5 text-right">Chương</th>
              <th className="px-3 py-2.5 text-right">Nhân vật</th>
              <th className="px-3 py-2.5 text-right">Trạng thái</th>
              <th className="px-3 py-2.5 text-right"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.slug} className="border-t border-border hover:bg-panel/60">
                <td className="px-3 py-2.5">
                  <Link
                    to="/admin/stories/$slug"
                    params={{ slug: s.slug }}
                    className="flex items-center gap-2.5"
                  >
                    {s.cover ? (
                      <img src={s.cover} className="size-9 rounded object-cover" />
                    ) : (
                      <div className="grid size-9 place-items-center rounded bg-background">
                        <BookOpen className="size-4 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <div className="font-medium">{s.title}</div>
                      <div className="font-mono text-[9.5px] text-muted-foreground">{s.slug}</div>
                    </div>
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">{s.author}</td>
                <td className="px-3 py-2.5 text-right font-mono">{s.chapters.length}</td>
                <td className="px-3 py-2.5 text-right font-mono">{s.characters.length}</td>
                <td className="px-3 py-2.5 text-right">
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider ${
                      s.status === "completed"
                        ? "bg-primary/15 text-primary"
                        : "bg-accent/15 text-accent"
                    }`}
                  >
                    {s.status === "completed" ? "Hoàn" : "Đang ra"}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={() => {
                      if (confirm(`Xoá "${s.title}"? Mọi chương sẽ mất.`)) {
                        adminStore.deleteStory(s.slug);
                      }
                    }}
                    className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"
                    title="Xoá truyện"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-muted-foreground">
                  Không có truyện phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// silence unused
void useNavigate;
