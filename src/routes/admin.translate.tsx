import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Languages,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
  Wand2,
} from "lucide-react";
import { adminStore, useAdminStories } from "@/stores/adminStore";
import type { Chapter } from "@/data/stories";

export const Route = createFileRoute("/admin/translate")({
  component: TranslatePage,
});

type Direction = "zh-vi" | "en-vi" | "vi-en";
type Engine = "lovable-ai" | "gemini-flash" | "gpt-5-mini" | "rule-based";

const DIRECTIONS: { id: Direction; label: string }[] = [
  { id: "zh-vi", label: "Trung → Việt" },
  { id: "en-vi", label: "Anh → Việt" },
  { id: "vi-en", label: "Việt → Anh" },
];

const ENGINES: { id: Engine; label: string; cost: string; quality: string }[] = [
  { id: "lovable-ai", label: "Lovable AI Gateway", cost: "Miễn phí (limit)", quality: "Cao" },
  { id: "gemini-flash", label: "Gemini 3 Flash", cost: "$0.075/1M tok", quality: "Cao" },
  { id: "gpt-5-mini", label: "GPT-5 Mini", cost: "$0.25/1M tok", quality: "Rất cao" },
  { id: "rule-based", label: "Bộ luật + Glossary (offline)", cost: "Miễn phí", quality: "Trung bình" },
];

// Mock glossary: source term → target preferred translation
const DEFAULT_GLOSSARY: Record<string, string> = {
  修仙: "tu tiên",
  筑基: "trúc cơ",
  金丹: "kim đan",
  元婴: "nguyên anh",
  化神: "hoá thần",
  炼气: "luyện khí",
  灵根: "linh căn",
  法宝: "pháp bảo",
  门派: "môn phái",
  宗门: "tông môn",
  师父: "sư phụ",
  师兄: "sư huynh",
  师弟: "sư đệ",
  道友: "đạo hữu",
};

function TranslatePage() {
  const stories = useAdminStories();
  const [slug, setSlug] = useState(stories[0]?.slug ?? "");
  const story = useMemo(() => stories.find((s) => s.slug === slug), [stories, slug]);
  const [chapterNo, setChapterNo] = useState<number | null>(
    stories[0]?.chapters[0]?.no ?? null,
  );
  const chapter: Chapter | undefined = story?.chapters.find((c) => c.no === chapterNo);

  const [direction, setDirection] = useState<Direction>("zh-vi");
  const [engine, setEngine] = useState<Engine>("lovable-ai");
  const [glossaryRaw, setGlossaryRaw] = useState(
    Object.entries(DEFAULT_GLOSSARY)
      .map(([s, t]) => `${s} = ${t}`)
      .join("\n"),
  );
  const glossary = useMemo(() => parseGlossary(glossaryRaw), [glossaryRaw]);
  const [translated, setTranslated] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [batch, setBatch] = useState<{ no: number; status: "queued" | "done" | "error" }[]>([]);

  function applyGlossary(text: string): string {
    let out = text;
    for (const [src, dst] of Object.entries(glossary)) {
      out = out.split(src).join(dst);
    }
    return out;
  }

  async function translateChapter() {
    if (!chapter) return;
    setBusy(true);
    setProgress(0);
    setTranslated([]);
    // Mock streaming: substitute glossary + add prefix per direction
    const prefix =
      direction === "zh-vi" ? "[VI] " : direction === "en-vi" ? "[VI] " : "[EN] ";
    const out: string[] = [];
    for (let i = 0; i < chapter.paragraphs.length; i++) {
      await new Promise((r) => setTimeout(r, 40));
      const p = chapter.paragraphs[i];
      out.push(prefix + applyGlossary(p));
      setProgress(Math.round(((i + 1) / chapter.paragraphs.length) * 100));
      setTranslated([...out]);
    }
    setBusy(false);
  }

  function commitTranslation() {
    if (!story || !chapter || translated.length === 0) return;
    adminStore.updateChapter(story.slug, chapter.no, {
      paragraphs: translated,
      title: applyGlossary(chapter.title),
      summary: translated[0]?.slice(0, 140) ?? chapter.summary,
    });
    alert(`Đã ghi đè bản dịch vào chương ${chapter.no}.`);
  }

  async function translateBatch(range: "untranslated" | "all" | "next10") {
    if (!story) return;
    let chs = story.chapters;
    if (range === "untranslated") chs = chs.filter((c) => !c.title.startsWith("[VI]"));
    if (range === "next10") {
      const start = chapterNo ?? chs[0]?.no ?? 0;
      chs = chs.filter((c) => c.no >= start).slice(0, 10);
    }
    setBatch(chs.map((c) => ({ no: c.no, status: "queued" })));
    setBusy(true);
    for (let i = 0; i < chs.length; i++) {
      const c = chs[i];
      await new Promise((r) => setTimeout(r, 250));
      adminStore.updateChapter(story.slug, c.no, {
        title: applyGlossary(c.title),
        paragraphs: c.paragraphs.map((p) => "[VI] " + applyGlossary(p)),
      });
      setBatch((b) =>
        b.map((x) => (x.no === c.no ? { ...x, status: "done" as const } : x)),
      );
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-6 py-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Dịch truyện
          </div>
          <h1 className="mt-1 flex items-center gap-2 font-display text-2xl font-semibold">
            <Languages className="size-5 text-primary" /> Workspace dịch thuật
          </h1>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Dịch tự động bằng AI hoặc theo glossary, có duyệt từng đoạn trước khi ghi đè vào chương.
          </p>
        </div>
      </div>

      {/* Cấu hình */}
      <div className="grid gap-3 rounded-lg border border-border bg-panel/40 p-4 md:grid-cols-4">
        <Field label="Truyện">
          <select
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setChapterNo(stories.find((s) => s.slug === e.target.value)?.chapters[0]?.no ?? null);
              setTranslated([]);
            }}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          >
            {stories.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Chương">
          <select
            value={chapterNo ?? ""}
            onChange={(e) => {
              setChapterNo(Number(e.target.value));
              setTranslated([]);
            }}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          >
            {story?.chapters.map((c) => (
              <option key={c.no} value={c.no}>
                Chương {c.no} — {c.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Hướng dịch">
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value as Direction)}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          >
            {DIRECTIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Engine">
          <select
            value={engine}
            onChange={(e) => setEngine(e.target.value as Engine)}
            className="w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-[12px] outline-none focus:border-primary"
          >
            {ENGINES.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label} · {e.cost}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-panel/30 px-3 py-2">
        <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
          <Sparkles className="size-3.5 text-accent" />
          {chapter
            ? `Chương ${chapter.no} · ${chapter.paragraphs.length} đoạn`
            : "Chưa chọn chương"}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={translateChapter}
            disabled={!chapter || busy}
            className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[11.5px] font-semibold text-primary-foreground disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5" />}
            Dịch chương này
          </button>
          <button
            onClick={() => translateBatch("next10")}
            disabled={!story || busy}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[11.5px] hover:bg-panel disabled:opacity-50"
          >
            <ArrowRight className="size-3.5" /> Dịch 10 chương kế
          </button>
          <button
            onClick={() => translateBatch("untranslated")}
            disabled={!story || busy}
            className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[11.5px] hover:bg-panel disabled:opacity-50"
          >
            <RefreshCw className="size-3.5" /> Dịch toàn bộ chương chưa dịch
          </button>
          <button
            onClick={commitTranslation}
            disabled={translated.length === 0}
            className="flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-[11.5px] font-semibold text-accent-foreground disabled:opacity-50"
          >
            <Save className="size-3.5" /> Ghi đè vào chương
          </button>
        </div>
      </div>

      {busy && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-panel">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Side-by-side */}
      <div className="grid gap-3 md:grid-cols-2">
        <Pane title="Bản gốc" subtitle={chapter?.title ?? ""}>
          {chapter ? (
            chapter.paragraphs.map((p, i) => (
              <p key={i} className="text-[12.5px] leading-relaxed">
                {p}
              </p>
            ))
          ) : (
            <Empty>Chọn chương để xem bản gốc.</Empty>
          )}
        </Pane>
        <Pane
          title="Bản dịch"
          subtitle={chapter ? applyGlossary(chapter.title) : ""}
          tone="accent"
        >
          {translated.length === 0 ? (
            <Empty>Bấm "Dịch chương này" để tạo bản dịch xem trước.</Empty>
          ) : (
            translated.map((p, i) => (
              <p key={i} className="text-[12.5px] leading-relaxed">
                <span className="mr-1.5 font-mono text-[9.5px] text-accent/70">{i + 1}</span>
                {p}
              </p>
            ))
          )}
        </Pane>
      </div>

      {/* Glossary + batch progress */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-panel/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="font-display text-[13px] font-semibold">Glossary / Thuật ngữ</div>
            <div className="font-mono text-[10px] text-muted-foreground">
              {Object.keys(glossary).length} cặp từ
            </div>
          </div>
          <textarea
            value={glossaryRaw}
            onChange={(e) => setGlossaryRaw(e.target.value)}
            placeholder="Mỗi dòng: nguồn = đích"
            className="h-44 w-full rounded-md border border-border bg-background p-2.5 font-mono text-[11.5px] outline-none focus:border-primary"
          />
          <p className="mt-1.5 text-[10.5px] text-muted-foreground">
            Glossary áp dụng trước/sau khi dịch để đảm bảo tên riêng & thuật ngữ tu tiên đồng nhất giữa các chương.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-panel/40 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="font-display text-[13px] font-semibold">Hàng đợi batch</div>
            {batch.length > 0 && (
              <div className="font-mono text-[10px] text-muted-foreground">
                {batch.filter((b) => b.status === "done").length}/{batch.length} hoàn tất
              </div>
            )}
          </div>
          {batch.length === 0 ? (
            <Empty>Chưa có batch chạy. Bấm "Dịch 10 chương kế" hoặc "Dịch toàn bộ".</Empty>
          ) : (
            <div className="max-h-44 overflow-y-auto font-mono text-[11px]">
              {batch.map((b) => (
                <div
                  key={b.no}
                  className="flex items-center justify-between border-t border-border py-1"
                >
                  <span>Chương {b.no}</span>
                  <span
                    className={
                      b.status === "done"
                        ? "flex items-center gap-1 text-primary"
                        : b.status === "error"
                          ? "text-destructive"
                          : "text-muted-foreground"
                    }
                  >
                    {b.status === "done" && <CheckCircle2 className="size-3" />}
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* helpers */

function parseGlossary(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const [src, dst] = line.split("=").map((x) => x.trim());
    if (src && dst) out[src] = dst;
  }
  return out;
}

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

function Pane({
  title,
  subtitle,
  children,
  tone,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  tone?: "accent";
}) {
  return (
    <div
      className={`flex h-[480px] flex-col rounded-lg border ${
        tone === "accent" ? "border-accent/25 bg-accent/4" : "border-border bg-panel/40"
      }`}
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="font-display text-[12.5px] font-semibold">{title}</div>
        <div className="truncate font-mono text-[10px] text-muted-foreground">{subtitle}</div>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto p-3">{children}</div>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid h-full place-items-center text-center text-[11.5px] text-muted-foreground">
      {children}
    </div>
  );
}
