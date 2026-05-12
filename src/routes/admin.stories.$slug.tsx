import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckSquare,
  Edit3,
  FileUp,
  FolderUp,
  Plus,
  Save,
  Square,
  Trash2,
  X,
} from "lucide-react";
import {
  adminStore,
  inferChapterNo,
  makeChapter,
  parseChapters,
  useAdminStory,
  type ParsedChapter,
} from "@/stores/adminStore";
import type { Chapter } from "@/data/stories";

export const Route = createFileRoute("/admin/stories/$slug")({
  component: StoryAdmin,
});

type Tab = "info" | "chapters" | "upload";

function StoryAdmin() {
  const { slug } = Route.useParams();
  const story = useAdminStory(slug);
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("chapters");

  if (!story) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12 text-center">
        <p className="text-muted-foreground">Không tìm thấy truyện "{slug}".</p>
        <Link to="/admin/stories" className="mt-4 inline-block text-primary underline">
          ← Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-6 py-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/stories"
            className="grid size-8 place-items-center rounded-md border border-border hover:bg-panel"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {story.slug}
            </div>
            <h1 className="font-display text-xl font-semibold">{story.title}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            to="/story/$slug"
            params={{ slug: story.slug }}
            className="rounded-md border border-border px-3 py-1.5 text-[11.5px] hover:bg-panel"
          >
            Xem trang user
          </Link>
          <button
            onClick={() => {
              if (confirm(`Xoá "${story.title}"? Mọi chương sẽ mất.`)) {
                adminStore.deleteStory(story.slug);
                navigate({ to: "/admin/stories" });
              }
            }}
            className="flex items-center gap-1.5 rounded-md border border-destructive/40 px-3 py-1.5 text-[11.5px] text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-3.5" /> Xoá truyện
          </button>
        </div>
      </div>

      <div className="flex gap-1 rounded-lg border border-border bg-panel/30 p-1">
        {([
          { id: "chapters", label: `Chương (${story.chapters.length})` },
          { id: "upload", label: "Nạp chương" },
          { id: "info", label: "Thông tin" },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-md px-3 py-2 text-[12px] font-medium transition ${
              tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-panel"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "info" && <InfoTab story={story} />}
      {tab === "chapters" && <ChaptersTab story={story} />}
      {tab === "upload" && <UploadTab story={story} />}
    </div>
  );
}

/* ─── Info ─── */

function InfoTab({ story }: { story: ReturnType<typeof useAdminStory> & object }) {
  const [form, setForm] = useState({
    title: story.title,
    altTitle: story.altTitle,
    author: story.author,
    cover: story.cover,
    description: story.description,
    status: story.status,
    genres: story.genres.join(", "),
    tags: story.tags.join(", "),
    rating: story.rating,
  });

  function save() {
    adminStore.updateStory(story.slug, {
      title: form.title.trim(),
      altTitle: form.altTitle.trim(),
      author: form.author.trim(),
      cover: form.cover.trim(),
      description: form.description.trim(),
      status: form.status,
      rating: Number(form.rating) || 0,
      genres: form.genres.split(",").map((g) => g.trim()).filter(Boolean),
      tags: form.tags.split(",").map((g) => g.trim()).filter(Boolean),
    });
    alert("Đã lưu");
  }

  return (
    <div className="grid gap-4 md:grid-cols-[260px_1fr]">
      <div className="space-y-2">
        {form.cover ? (
          <img src={form.cover} className="aspect-[2/3] w-full rounded-lg object-cover" />
        ) : (
          <div className="grid aspect-[2/3] w-full place-items-center rounded-lg border border-dashed border-border text-muted-foreground">
            Chưa có bìa
          </div>
        )}
        <Field label="URL bìa">
          <input
            value={form.cover}
            onChange={(e) => setForm({ ...form, cover: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          />
        </Field>
      </div>
      <div className="space-y-3">
        <Field label="Tiêu đề">
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] outline-none focus:border-primary"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tên khác">
            <input
              value={form.altTitle}
              onChange={(e) => setForm({ ...form, altTitle: e.target.value })}
              className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
            />
          </Field>
          <Field label="Tác giả">
            <input
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
            />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Trạng thái">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as "ongoing" | "completed" })}
              className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
            >
              <option value="ongoing">Đang ra</option>
              <option value="completed">Hoàn thành</option>
            </select>
          </Field>
          <Field label="Đánh giá (0-5)">
            <input
              type="number"
              step="0.1"
              min={0}
              max={5}
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
              className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
            />
          </Field>
          <Field label="Chương hiện có">
            <div className="rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-[12px] text-muted-foreground">
              {story.chapters.length}
            </div>
          </Field>
        </div>
        <Field label="Thể loại (cách nhau bởi dấu phẩy)">
          <input
            value={form.genres}
            onChange={(e) => setForm({ ...form, genres: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          />
        </Field>
        <Field label="Tag">
          <input
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          />
        </Field>
        <Field label="Mô tả">
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="h-32 w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          />
        </Field>
        <div className="flex justify-end">
          <button
            onClick={save}
            className="flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground hover:brightness-110"
          >
            <Save className="size-3.5" /> Lưu thông tin
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Chapters ─── */

function ChaptersTab({ story }: { story: ReturnType<typeof useAdminStory> & object }) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [editing, setEditing] = useState<Chapter | null>(null);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return story.chapters;
    return story.chapters.filter(
      (c) => c.title.toLowerCase().includes(t) || String(c.no).includes(t),
    );
  }, [story.chapters, q]);

  function toggle(no: number) {
    const next = new Set(sel);
    next.has(no) ? next.delete(no) : next.add(no);
    setSel(next);
  }
  const allSelected = filtered.length > 0 && filtered.every((c) => sel.has(c.no));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm chương theo số hoặc tiêu đề…"
          className="flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-[12px] outline-none focus:border-primary"
        />
        <button
          onClick={() => {
            const maxNo = story.chapters.reduce((m, c) => Math.max(m, c.no), 0);
            setEditing({
              no: maxNo + 1,
              title: `Chương ${maxNo + 1}`,
              summary: "",
              paragraphs: [""],
              appears: [],
              locations: [],
            });
          }}
          className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-primary-foreground"
        >
          <Plus className="size-3.5" /> Thêm chương
        </button>
        {sel.size > 0 && (
          <button
            onClick={() => {
              if (confirm(`Xoá ${sel.size} chương đã chọn?`)) {
                adminStore.deleteChapters(story.slug, Array.from(sel));
                setSel(new Set());
              }
            }}
            className="flex items-center gap-1.5 rounded-md border border-destructive/40 px-3 py-1.5 text-[11.5px] text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-3.5" /> Xoá {sel.size}
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-panel/40">
        <table className="w-full text-[12px]">
          <thead className="bg-panel/60 text-left font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="w-10 px-3 py-2.5">
                <button
                  onClick={() => {
                    if (allSelected) setSel(new Set());
                    else setSel(new Set(filtered.map((c) => c.no)));
                  }}
                >
                  {allSelected ? (
                    <CheckSquare className="size-3.5 text-primary" />
                  ) : (
                    <Square className="size-3.5" />
                  )}
                </button>
              </th>
              <th className="w-16 px-3 py-2.5">#</th>
              <th className="px-3 py-2.5">Tiêu đề</th>
              <th className="w-20 px-3 py-2.5 text-right">Đoạn</th>
              <th className="w-24 px-3 py-2.5 text-right"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.no} className="border-t border-border hover:bg-panel/60">
                <td className="px-3 py-2">
                  <button onClick={() => toggle(c.no)}>
                    {sel.has(c.no) ? (
                      <CheckSquare className="size-3.5 text-primary" />
                    ) : (
                      <Square className="size-3.5 text-muted-foreground" />
                    )}
                  </button>
                </td>
                <td className="px-3 py-2 font-mono">{c.no}</td>
                <td className="px-3 py-2">
                  <div className="font-medium">{c.title}</div>
                  {c.summary && (
                    <div className="line-clamp-1 text-[11px] text-muted-foreground">{c.summary}</div>
                  )}
                </td>
                <td className="px-3 py-2 text-right font-mono text-muted-foreground">
                  {c.paragraphs.length}
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    onClick={() => setEditing(c)}
                    className="rounded-md p-1.5 text-muted-foreground hover:text-foreground"
                    title="Sửa"
                  >
                    <Edit3 className="size-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Xoá chương ${c.no}?`)) adminStore.deleteChapter(story.slug, c.no);
                    }}
                    className="rounded-md p-1.5 text-destructive hover:bg-destructive/10"
                    title="Xoá"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-muted-foreground">
                  Chưa có chương nào — thử nạp từ tab "Nạp chương".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <ChapterEditor
          slug={story.slug}
          original={story.chapters.find((c) => c.no === editing.no) ?? null}
          chapter={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function ChapterEditor({
  slug,
  original,
  chapter,
  onClose,
}: {
  slug: string;
  original: Chapter | null;
  chapter: Chapter;
  onClose: () => void;
}) {
  const [no, setNo] = useState(chapter.no);
  const [title, setTitle] = useState(chapter.title);
  const [summary, setSummary] = useState(chapter.summary);
  const [body, setBody] = useState(chapter.paragraphs.join("\n\n"));

  function save() {
    const paragraphs = body
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const next: Chapter = {
      ...chapter,
      no,
      title: title.trim() || `Chương ${no}`,
      summary: summary.trim() || paragraphs[0]?.slice(0, 140) || "",
      paragraphs,
    };
    try {
      if (original) {
        if (original.no !== no) {
          adminStore.deleteChapter(slug, original.no);
          adminStore.addChapter(slug, next);
        } else {
          adminStore.updateChapter(slug, original.no, next);
        }
      } else {
        adminStore.addChapter(slug, next);
      }
      onClose();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-panel shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="font-display text-[14px] font-semibold">
            {original ? `Sửa chương ${original.no}` : "Thêm chương mới"}
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 hover:bg-background">
            <X className="size-4" />
          </button>
        </div>
        <div className="grid gap-3 overflow-y-auto p-5">
          <div className="grid grid-cols-[100px_1fr] gap-3">
            <Field label="Số chương">
              <input
                type="number"
                value={no}
                onChange={(e) => setNo(Number(e.target.value))}
                className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] outline-none focus:border-primary"
              />
            </Field>
            <Field label="Tiêu đề">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] outline-none focus:border-primary"
              />
            </Field>
          </div>
          <Field label="Tóm tắt">
            <input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
            />
          </Field>
          <Field label="Nội dung (mỗi đoạn cách nhau bằng dòng trống)">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="h-72 w-full rounded-md border border-border bg-background p-3 font-mono text-[12px] outline-none focus:border-primary"
            />
          </Field>
        </div>
        <div className="flex justify-end gap-2 border-t border-border bg-panel/50 px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-md border border-border px-3 py-1.5 text-[11.5px] text-muted-foreground hover:text-foreground"
          >
            Huỷ
          </button>
          <button
            onClick={save}
            className="flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-[12px] font-semibold text-primary-foreground"
          >
            <Save className="size-3.5" /> Lưu
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Upload ─── */

function UploadTab({ story }: { story: ReturnType<typeof useAdminStory> & object }) {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedChapter[]>([]);
  const [busy, setBusy] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);

  async function onFiles(list: FileList | null) {
    if (!list || !list.length) return;
    setBusy(true);
    const out: ParsedChapter[] = [];
    let i = 0;
    const arr = Array.from(list)
      .filter((f) => /\.(txt|md|text)$/i.test(f.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    for (const f of arr) {
      const content = await f.text();
      const fromContent = parseChapters(content, ++i);
      if (fromContent.length === 1 && !/chương|chapter/i.test(content.slice(0, 200))) {
        const meta = inferChapterNo(f.name, i);
        out.push({ no: meta.no, title: meta.title, paragraphs: fromContent[0].paragraphs });
      } else {
        out.push(...fromContent);
      }
    }
    const seen = new Set<number>();
    setParsed(out.filter((p) => (seen.has(p.no) ? false : (seen.add(p.no), true))).sort((a, b) => a.no - b.no));
    setBusy(false);
  }

  function commit() {
    if (!parsed.length) return;
    if (overwrite) adminStore.updateStory(story.slug, { chapters: [] });
    adminStore.upsertChapters(story.slug, parsed.map(makeChapter));
    setParsed([]);
    setText("");
    alert(`Đã nạp ${parsed.length} chương`);
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-3">
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-panel/30 p-4 text-[12px] hover:border-primary/50"
        >
          <FileUp className="size-4" /> Chọn file .txt
          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".txt,.md,text/plain"
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
        </button>
        <button
          onClick={() => folderRef.current?.click()}
          className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-panel/30 p-4 text-[12px] hover:border-primary/50"
        >
          <FolderUp className="size-4" /> Chọn thư mục
          <input
            ref={folderRef}
            type="file"
            // @ts-expect-error chromium
            webkitdirectory=""
            directory=""
            multiple
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
        </button>
        <label className="flex items-center justify-center gap-2 rounded-lg border border-border bg-panel/30 p-4 text-[12px]">
          <input
            type="checkbox"
            checked={overwrite}
            onChange={(e) => setOverwrite(e.target.checked)}
          />
          Xoá hết chương cũ
        </label>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Hoặc dán văn bản…\n\nChương 1: …\nNội dung…`}
        className="h-48 w-full rounded-lg border border-border bg-background p-3 font-mono text-[12px] outline-none focus:border-primary"
      />
      <div className="flex justify-end gap-2">
        <button
          onClick={() => text.trim() && setParsed(parseChapters(text))}
          disabled={!text.trim()}
          className="rounded-md bg-accent px-3.5 py-1.5 text-[11.5px] font-semibold text-accent-foreground disabled:opacity-50"
        >
          Phân tích văn bản
        </button>
      </div>

      {busy && <div className="text-[12px] text-muted-foreground">Đang xử lý…</div>}

      {parsed.length > 0 && (
        <div className="space-y-2 rounded-lg border border-border bg-panel/40 p-3">
          <div className="flex items-center justify-between">
            <div className="font-display text-[13px] font-semibold">
              Sẵn sàng nạp {parsed.length} chương
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setParsed([])}
                className="rounded-md border border-border px-3 py-1.5 text-[11px]"
              >
                Huỷ
              </button>
              <button
                onClick={commit}
                className="rounded-md bg-primary px-3.5 py-1.5 text-[11.5px] font-semibold text-primary-foreground"
              >
                Nạp vào truyện
              </button>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto font-mono text-[11px]">
            {parsed.map((p) => {
              const exists = story.chapters.some((c) => c.no === p.no);
              return (
                <div key={p.no} className="flex justify-between border-t border-border py-1">
                  <span>
                    #{p.no} — {p.title}
                  </span>
                  <span className={exists ? "text-amber-500" : "text-primary"}>
                    {exists ? "ghi đè" : "mới"} · {p.paragraphs.length} đoạn
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── helpers ─── */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
    </label>
  );
}
