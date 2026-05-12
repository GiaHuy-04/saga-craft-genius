import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { CheckCircle2, FileText, FolderUp, Loader2, Upload, X } from "lucide-react";
import {
  adminStore,
  inferChapterNo,
  makeChapter,
  parseChapters,
  useAdminStories,
  type ParsedChapter,
} from "@/stores/adminStore";

export const Route = createFileRoute("/admin/upload")({
  component: UploadPage,
});

type Mode = "paste" | "files" | "folder";

function UploadPage() {
  const stories = useAdminStories();
  const navigate = useNavigate();
  const [slug, setSlug] = useState(stories[0]?.slug ?? "");
  const [mode, setMode] = useState<Mode>("paste");
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedChapter[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const folderRef = useRef<HTMLInputElement>(null);

  const story = useMemo(() => stories.find((s) => s.slug === slug), [stories, slug]);

  function reset() {
    setText("");
    setParsed([]);
    setDone(null);
  }

  function onPaste() {
    if (!text.trim()) return;
    setParsed(parseChapters(text));
  }

  async function onFiles(list: FileList | null) {
    if (!list || !list.length) return;
    setBusy(true);
    setDone(null);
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
    const dedup = out.filter((p) => (seen.has(p.no) ? false : (seen.add(p.no), true)));
    dedup.sort((a, b) => a.no - b.no);
    setParsed(dedup);
    setBusy(false);
  }

  function commit() {
    if (!story || !parsed.length) return;
    setBusy(true);
    try {
      if (overwrite) {
        adminStore.updateStory(story.slug, { chapters: [] });
      }
      adminStore.upsertChapters(story.slug, parsed.map(makeChapter));
      setDone(parsed.length);
      setParsed([]);
      setText("");
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-6 py-8">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Nạp văn bản
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold">Tải lên / quét chương</h1>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          Hỗ trợ dán văn bản, file <code>.txt</code>/<code>.md</code> hoặc cả thư mục. Bộ phân tích sẽ
          tự nhận dạng tiêu đề <em>"Chương N: …"</em> hoặc dùng tên file để gán số chương.
        </p>
      </div>

      <div className="grid gap-3 rounded-lg border border-border bg-panel/40 p-4 md:grid-cols-[1fr_auto_auto]">
        <label className="block">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Truyện đích
          </div>
          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          >
            {stories.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title} — {s.chapters.length} ch.
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-end gap-2 text-[11.5px] text-muted-foreground">
          <input
            type="checkbox"
            checked={overwrite}
            onChange={(e) => setOverwrite(e.target.checked)}
            className="size-3.5"
          />
          Xoá hết chương cũ trước khi nạp
        </label>
        <Link
          to="/admin/stories/new"
          className="self-end rounded-md border border-border px-3 py-1.5 text-center text-[11px] hover:bg-panel"
        >
          + Truyện mới
        </Link>
      </div>

      <div className="flex gap-1 rounded-lg border border-border bg-panel/30 p-1">
        {([
          { id: "paste", label: "Dán văn bản", icon: FileText },
          { id: "files", label: "Tải file .txt", icon: Upload },
          { id: "folder", label: "Quét thư mục", icon: FolderUp },
        ] as const).map((t) => {
          const Icon = t.icon;
          const active = mode === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setMode(t.id);
                reset();
              }}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-medium transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-panel"
              }`}
            >
              <Icon className="size-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {mode === "paste" && (
        <div className="space-y-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Dán nội dung dạng:\n\nChương 1: Khởi đầu\nNội dung đoạn 1...\n\nChương 2: Bước ngoặt\n...`}
            className="h-72 w-full rounded-lg border border-border bg-background p-3 font-mono text-[12px] outline-none focus:border-primary"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => setText("")}
              className="rounded-md border border-border px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground"
            >
              Xoá
            </button>
            <button
              onClick={onPaste}
              disabled={!text.trim()}
              className="rounded-md bg-accent px-3.5 py-1.5 text-[11.5px] font-semibold text-accent-foreground disabled:opacity-50"
            >
              Phân tích
            </button>
          </div>
        </div>
      )}

      {mode === "files" && (
        <DropZone
          label="Kéo & thả file .txt / .md vào đây hoặc bấm để chọn"
          onPick={() => fileRef.current?.click()}
          onDrop={(fl) => onFiles(fl)}
        >
          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".txt,.md,text/plain"
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
        </DropZone>
      )}

      {mode === "folder" && (
        <DropZone
          label="Chọn thư mục — hệ thống sẽ quét toàn bộ file .txt bên trong"
          onPick={() => folderRef.current?.click()}
          onDrop={(fl) => onFiles(fl)}
        >
          <input
            ref={folderRef}
            type="file"
            // @ts-expect-error chromium directory picker
            webkitdirectory=""
            directory=""
            multiple
            className="hidden"
            onChange={(e) => onFiles(e.target.files)}
          />
        </DropZone>
      )}

      {busy && (
        <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" /> Đang xử lý…
        </div>
      )}

      {done !== null && (
        <div className="flex items-center justify-between rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-[12.5px] text-primary">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4" />
            Đã nạp {done} chương vào "{story?.title}".
          </div>
          {story && (
            <button
              onClick={() => navigate({ to: "/admin/stories/$slug", params: { slug: story.slug } })}
              className="rounded-md bg-primary px-3 py-1 text-[11px] font-semibold text-primary-foreground"
            >
              Mở quản lý chương →
            </button>
          )}
        </div>
      )}

      {parsed.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-display text-[13px] font-semibold">
              Xem trước {parsed.length} chương
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setParsed([])}
                className="rounded-md border border-border px-3 py-1.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                Huỷ
              </button>
              <button
                onClick={commit}
                disabled={busy || !story}
                className="rounded-md bg-primary px-3.5 py-1.5 text-[11.5px] font-semibold text-primary-foreground disabled:opacity-50"
              >
                Nạp vào "{story?.title}"
              </button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto rounded-lg border border-border bg-panel/40">
            <table className="w-full text-[11.5px]">
              <thead className="sticky top-0 bg-panel text-left font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="w-16 px-3 py-2">#</th>
                  <th className="px-3 py-2">Tiêu đề</th>
                  <th className="w-20 px-3 py-2 text-right">Đoạn</th>
                  <th className="w-24 px-3 py-2 text-right">Trạng thái</th>
                  <th className="w-10 px-2"></th>
                </tr>
              </thead>
              <tbody>
                {parsed.map((p, i) => {
                  const exists = story?.chapters.some((c) => c.no === p.no);
                  return (
                    <tr key={i} className="border-t border-border">
                      <td className="px-3 py-1.5 font-mono">{p.no}</td>
                      <td className="px-3 py-1.5">{p.title}</td>
                      <td className="px-3 py-1.5 text-right font-mono text-muted-foreground">
                        {p.paragraphs.length}
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] uppercase ${
                            exists
                              ? "bg-amber-500/15 text-amber-500"
                              : "bg-primary/15 text-primary"
                          }`}
                        >
                          {exists ? "Ghi đè" : "Mới"}
                        </span>
                      </td>
                      <td className="px-2 py-1.5 text-right">
                        <button
                          onClick={() => setParsed(parsed.filter((_, j) => j !== i))}
                          className="text-muted-foreground hover:text-destructive"
                          title="Bỏ chương này"
                        >
                          <X className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function DropZone({
  label,
  onPick,
  onDrop,
  children,
}: {
  label: string;
  onPick: () => void;
  onDrop: (fl: FileList) => void;
  children: React.ReactNode;
}) {
  const [over, setOver] = useState(false);
  return (
    <div
      onClick={onPick}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onDrop(e.dataTransfer.files);
      }}
      className={`grid h-44 cursor-pointer place-items-center rounded-lg border-2 border-dashed p-6 text-center transition ${
        over
          ? "border-primary bg-primary/5"
          : "border-border bg-panel/30 hover:border-primary/50 hover:bg-panel/50"
      }`}
    >
      <div>
        <Upload className="mx-auto size-6 text-muted-foreground" />
        <div className="mt-2 text-[12.5px]">{label}</div>
        <div className="mt-1 font-mono text-[10px] text-muted-foreground">
          Tên file dạng "012-tieu-de.txt" hoặc "chuong-12.txt" sẽ tự suy ra số chương
        </div>
      </div>
      {children}
    </div>
  );
}
