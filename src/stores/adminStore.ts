/**
 * Admin store — mock CRUD over stories/chapters with localStorage persistence.
 * Replace with Lovable Cloud calls when backend is enabled.
 */
import { useSyncExternalStore } from "react";
import { stories as seedStories, type Story, type Chapter } from "@/data/stories";

const KEY = "moonlight.admin.stories.v1";

type State = { stories: Story[] };

let state: State = load();
const listeners = new Set<() => void>();

function load(): State {
  if (typeof window === "undefined") return { stories: seedStories };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { stories: seedStories };
    const parsed = JSON.parse(raw) as State;
    if (!parsed.stories?.length) return { stories: seedStories };
    return parsed;
  } catch {
    return { stories: seedStories };
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
}

function emit() {
  persist();
  listeners.forEach((l) => l());
}

function set(next: State) {
  state = next;
  emit();
}

function update(mut: (s: State) => void) {
  const draft: State = { stories: state.stories.map((s) => ({ ...s })) };
  mut(draft);
  set(draft);
}

/* ─── public API ─── */

export const adminStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get(): State {
    return state;
  },
  reset() {
    set({ stories: seedStories });
  },

  createStory(input: Pick<Story, "slug" | "title" | "author" | "description"> & Partial<Story>): Story {
    const story: Story = {
      slug: input.slug,
      title: input.title,
      altTitle: input.altTitle ?? "",
      author: input.author,
      cover: input.cover ?? "",
      banner: input.banner ?? "",
      genres: input.genres ?? [],
      tags: input.tags ?? [],
      status: input.status ?? "ongoing",
      totalChapters: input.totalChapters ?? 0,
      rating: input.rating ?? 0,
      description: input.description,
      progress: input.progress ?? 0,
      characters: input.characters ?? [],
      chapters: input.chapters ?? [],
      relations: input.relations ?? [],
      sects: input.sects ?? [],
    };
    update((s) => {
      if (s.stories.some((x) => x.slug === story.slug)) {
        throw new Error(`Slug "${story.slug}" đã tồn tại`);
      }
      s.stories = [story, ...s.stories];
    });
    return story;
  },

  updateStory(slug: string, patch: Partial<Story>) {
    update((s) => {
      s.stories = s.stories.map((x) => (x.slug === slug ? { ...x, ...patch } : x));
    });
  },

  deleteStory(slug: string) {
    update((s) => {
      s.stories = s.stories.filter((x) => x.slug !== slug);
    });
  },

  addChapter(slug: string, ch: Chapter) {
    update((s) => {
      const st = s.stories.find((x) => x.slug === slug);
      if (!st) return;
      if (st.chapters.some((c) => c.no === ch.no)) {
        throw new Error(`Chương ${ch.no} đã tồn tại`);
      }
      st.chapters = [...st.chapters, ch].sort((a, b) => a.no - b.no);
      st.totalChapters = Math.max(st.totalChapters, ch.no);
    });
  },

  upsertChapters(slug: string, chs: Chapter[]) {
    update((s) => {
      const st = s.stories.find((x) => x.slug === slug);
      if (!st) return;
      const map = new Map(st.chapters.map((c) => [c.no, c]));
      chs.forEach((c) => map.set(c.no, c));
      st.chapters = Array.from(map.values()).sort((a, b) => a.no - b.no);
      st.totalChapters = Math.max(st.totalChapters, ...st.chapters.map((c) => c.no));
    });
  },

  updateChapter(slug: string, no: number, patch: Partial<Chapter>) {
    update((s) => {
      const st = s.stories.find((x) => x.slug === slug);
      if (!st) return;
      st.chapters = st.chapters.map((c) => (c.no === no ? { ...c, ...patch } : c));
    });
  },

  deleteChapter(slug: string, no: number) {
    update((s) => {
      const st = s.stories.find((x) => x.slug === slug);
      if (!st) return;
      st.chapters = st.chapters.filter((c) => c.no !== no);
    });
  },

  deleteChapters(slug: string, nos: number[]) {
    const set = new Set(nos);
    update((s) => {
      const st = s.stories.find((x) => x.slug === slug);
      if (!st) return;
      st.chapters = st.chapters.filter((c) => !set.has(c.no));
    });
  },
};

/* ─── hooks ─── */

export function useAdminStories(): Story[] {
  return useSyncExternalStore(
    adminStore.subscribe,
    () => adminStore.get().stories,
    () => seedStories,
  );
}

export function useAdminStory(slug: string): Story | undefined {
  const stories = useAdminStories();
  return stories.find((s) => s.slug === slug);
}

/* ─── parsing helpers ─── */

export type ParsedChapter = { no: number; title: string; paragraphs: string[] };

/** Split a single text blob into chapters using a header regex. */
export function parseChapters(text: string, startNo = 1): ParsedChapter[] {
  // matches: "Chương 12: title", "Chương 12 - title", "Chapter 12 ..."
  const re = /^\s*(?:chương|chapter|ch\.?)\s*(\d+)\s*[:\-–.]?\s*(.*)$/gim;
  const matches: { idx: number; no: number; title: string }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    matches.push({ idx: m.index, no: parseInt(m[1], 10), title: (m[2] || "").trim() });
  }
  if (matches.length === 0) {
    // single chapter
    return [{ no: startNo, title: "Chương " + startNo, paragraphs: splitParas(text) }];
  }
  const out: ParsedChapter[] = [];
  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const next = matches[i + 1];
    const headerEnd = text.indexOf("\n", cur.idx);
    const body = text.slice(headerEnd === -1 ? cur.idx : headerEnd + 1, next ? next.idx : undefined);
    out.push({
      no: cur.no,
      title: cur.title || `Chương ${cur.no}`,
      paragraphs: splitParas(body),
    });
  }
  return out;
}

function splitParas(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Parse filename for chapter number, e.g. "012-title.txt", "chuong-12.txt", "12.txt" */
export function inferChapterNo(filename: string, fallback: number): { no: number; title: string } {
  const stem = filename.replace(/\.[^.]+$/, "");
  const m = stem.match(/(?:^|[^\d])(\d{1,5})(?:[^\d]|$)/);
  const no = m ? parseInt(m[1], 10) : fallback;
  const title = stem
    .replace(/^[\d_\-\s.]+/, "")
    .replace(/[_\-]+/g, " ")
    .trim() || `Chương ${no}`;
  return { no, title };
}

export function makeChapter(p: ParsedChapter): Chapter {
  return {
    no: p.no,
    title: p.title,
    summary: p.paragraphs[0]?.slice(0, 140) ?? "",
    paragraphs: p.paragraphs,
    appears: [],
    locations: [],
  };
}
