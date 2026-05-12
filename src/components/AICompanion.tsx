import { Sparkles, X, Send, Shield } from "lucide-react";
import { useState } from "react";
import { getStory } from "@/data/stories";

type Msg = { role: "user" | "ai"; text: string };

export function AICompanion({
  open,
  onClose,
  slug,
  contextChapter,
}: {
  open: boolean;
  onClose: () => void;
  slug?: string;
  contextChapter?: number;
}) {
  const story = slug ? getStory(slug) : undefined;
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "ai",
      text: story
        ? `Mình đang đọc cùng bạn "${story.title}". Hỏi mình bất kỳ điều gì về nhân vật, địa điểm hoặc cốt truyện — mình sẽ chỉ tiết lộ tới chương ${contextChapter ?? story.progress}.`
        : `Chào! Chọn một bộ truyện trong thư viện rồi quay lại đây để hỏi AI nhé.`,
    },
  ]);
  const [input, setInput] = useState("");

  const send = () => {
    if (!input.trim()) return;
    const q = input.trim();
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "ai", text: mockAnswer(q, story?.slug) }]);
    }, 500);
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm" onClick={onClose} />
      <aside className="anim-slide-in fixed right-0 top-0 z-50 flex h-full w-[420px] flex-col border-l border-border bg-panel">
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="grid size-7 place-items-center rounded-md bg-accent/15 text-accent">
              <Sparkles className="size-4" />
            </div>
            <div>
              <div className="text-sm font-semibold">AI Companion</div>
              {story && (
                <div className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                  <Shield className="size-2.5" /> Spoiler-safe · Ch.{" "}
                  {contextChapter ?? story.progress}
                </div>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {msgs.map((m, i) => (
            <div
              key={i}
              className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "ai"
                  ? "border border-accent/20 bg-accent/5 text-foreground/90"
                  : "ml-auto bg-primary/15 text-primary-foreground/90 ring-1 ring-primary/30"
              }`}
            >
              {m.text}
            </div>
          ))}
        </div>

        <div className="border-t border-border p-4">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {["Tóm tắt arc hiện tại", "Vai trò của Mặc Đại Phu?", "Pháp bảo của Hàn Lập?"].map(
              (s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="rounded-full border border-border bg-background/40 px-2.5 py-1 text-[10px] text-muted-foreground hover:border-accent/40 hover:text-accent"
                >
                  {s}
                </button>
              ),
            )}
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3 py-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Hỏi AI về truyện..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button
              onClick={send}
              className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground hover:brightness-110"
            >
              <Send className="size-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function mockAnswer(q: string, slug?: string) {
  const lower = q.toLowerCase();
  if (lower.includes("mặc") || lower.includes("mac"))
    return "Mặc Đại Phu là y sư của Thất Huyền Môn — vai 'mentor hi sinh' điển hình. Ông là cánh cửa đầu tiên đưa Hàn Lập tiếp xúc tu tiên giới.";
  if (lower.includes("hàn") || lower.includes("han"))
    return "Hàn Lập (Trúc Cơ Kỳ) — phàm nhân tu tiên. Sức mạnh đến từ tích lũy & cẩn trọng, không từ thiên phú. Pháp bảo định mệnh: Bình Thần Bí.";
  if (lower.includes("pháp bảo") || lower.includes("bình"))
    return "Bình Thần Bí — pháp bảo định mệnh giúp tăng tốc thảo dược, là nền tảng cho mọi đột phá sau này của Hàn Lập.";
  if (lower.includes("tóm tắt") || lower.includes("arc"))
    return "Arc 1 (Ch. 1—100): Hàn Lập rời thôn → vào Thất Huyền Môn → gặp Mặc Đại Phu → phát hiện Bình Thần Bí → đột phá Trúc Cơ → đối mặt mối đe dọa Thiên Khuyết Lão Tổ.";
  return slug
    ? "Đây là câu trả lời demo — sau khi bật Lovable Cloud, mình sẽ trả lời thật bằng AI dựa trên nội dung truyện đã đọc."
    : "Bạn cần mở một truyện trước nhé.";
}
