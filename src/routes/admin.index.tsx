import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Brain, FileUp, Languages, Library, Plus, ScrollText, Users } from "lucide-react";
import { useAdminStories } from "@/stores/adminStore";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const stories = useAdminStories();
  const totalChapters = stories.reduce((s, x) => s + x.chapters.length, 0);
  const totalCharacters = stories.reduce((s, x) => s + x.characters.length, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Bảng điều khiển admin
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold">Quản trị nội dung</h1>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          Tạo / sửa / xoá truyện · nạp chương từ văn bản, file <code>.txt</code> hoặc cả thư mục · quản lý
          metadata, nhân vật, tông môn.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Stat icon={Library} label="Truyện" value={stories.length} />
        <Stat icon={ScrollText} label="Chương đã có" value={totalChapters} />
        <Stat icon={Users} label="Nhân vật khai báo" value={totalCharacters} />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Action
          to="/admin/stories"
          icon={Library}
          title="Truyện & Chương"
          desc="Danh sách truyện, sửa thông tin, quản lý chương."
        />
        <Action
          to="/admin/stories/new"
          icon={Plus}
          title="Tạo truyện mới"
          desc="Khai metadata cơ bản trước khi nạp chương."
        />
        <Action
          to="/admin/upload"
          icon={FileUp}
          title="Nạp văn bản nhanh"
          desc="Dán text, upload .txt hoặc chọn cả folder để quét."
        />
        <Action
          to="/admin/translate"
          icon={Languages}
          title="Dịch truyện"
          desc="Workspace dịch AI, glossary, batch nhiều chương."
        />
        <Action
          to="/admin/ai"
          icon={Brain}
          title="AI Hub"
          desc="Luồng AI, model, template, phê duyệt, sinh ảnh."
        />
      </div>

      <div>
        <h2 className="mb-2 font-display text-sm font-semibold">Truyện gần đây</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {stories.slice(0, 6).map((s) => (
            <Link
              key={s.slug}
              to="/admin/stories/$slug"
              params={{ slug: s.slug }}
              className="flex items-center gap-3 rounded-lg border border-border bg-panel/50 p-3 hover:bg-panel"
            >
              {s.cover ? (
                <img src={s.cover} className="size-12 rounded object-cover" />
              ) : (
                <div className="grid size-12 place-items-center rounded bg-background">
                  <BookOpen className="size-5 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1">
                <div className="font-display text-[13px] font-semibold leading-tight">{s.title}</div>
                <div className="font-mono text-[10px] text-muted-foreground">
                  {s.chapters.length} chương · {s.characters.length} nhân vật
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Library; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-panel/60 p-4">
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-primary" />
        <span className="font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <div className="mt-1.5 font-display text-2xl font-semibold">{value}</div>
    </div>
  );
}

function Action({
  to,
  icon: Icon,
  title,
  desc,
}: {
  to: "/admin/stories" | "/admin/stories/new" | "/admin/upload" | "/admin/translate" | "/admin/ai";
  icon: typeof Library;
  title: string;
  desc: string;
}) {
  return (
    <Link
      to={to}
      className="group rounded-lg border border-border bg-panel/60 p-4 transition hover:border-primary/40 hover:bg-panel"
    >
      <div className="flex items-center gap-2">
        <Icon className="size-4 text-primary" />
        <span className="font-display text-[13px] font-semibold">{title}</span>
      </div>
      <div className="mt-1 text-[11px] text-muted-foreground">{desc}</div>
    </Link>
  );
}
