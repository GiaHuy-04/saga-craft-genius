import { useState } from "react";
import worldMap from "@/assets/world-map.jpg";
import hanLap from "@/assets/han-lap.jpg";
import {
  Compass,
  Map as MapIcon,
  Route,
  Sparkles,
  Plus,
  Minus,
  Crosshair,
  Sword,
  Mountain,
  Building2,
  ScrollText,
  Network,
  ChevronDown,
  X,
  RotateCcw,
} from "lucide-react";

type Tab = "world" | "routes" | "influence";

const locations = [
  { id: "that-huyen-mon", name: "Thất Huyền Môn", type: "sect", x: 38, y: 48, ch: 1, primary: true },
  { id: "than-thu-coc", name: "Thần Thủ Cốc", type: "sub", x: 30, y: 38, ch: 8 },
  { id: "luyen-cot-nhai", name: "Luyện Cốt Nhai", type: "sub", x: 33, y: 60, ch: 12 },
  { id: "gia-nguyen-thanh", name: "Gia Nguyên Thành", type: "city", x: 56, y: 62, ch: 12 },
  { id: "thai-nam", name: "Thái Nam Tiểu Hội", type: "event", x: 60, y: 32, ch: 52 },
  { id: "hoang-phong", name: "Hoàng Phong Cốc", type: "sect", x: 72, y: 22, ch: 68 },
  { id: "thien-lam", name: "Thiên Lam Sơn", type: "sect", x: 70, y: 48, ch: 35 },
];

const route: Array<[number, number]> = [
  [38, 48],
  [33, 60],
  [56, 62],
  [60, 32],
  [72, 22],
];

export function WorldMapView() {
  const [tab, setTab] = useState<Tab>("world");
  const [selected, setSelected] = useState<string>("that-huyen-mon");

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <LeftSidebar />
      <main className="relative flex flex-1 flex-col overflow-hidden bg-[#080a0f]">
        {/* Tabs */}
        <nav className="absolute left-1/2 top-6 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-panel/80 p-1 shadow-2xl backdrop-blur-xl">
          <TabBtn active={tab === "world"} onClick={() => setTab("world")} icon={<MapIcon className="size-3.5" />}>
            Thế giới
          </TabBtn>
          <TabBtn active={tab === "routes"} onClick={() => setTab("routes")} icon={<Route className="size-3.5" />}>
            Tuyến đường
          </TabBtn>
          <TabBtn active={tab === "influence"} onClick={() => setTab("influence")} icon={<Network className="size-3.5" />}>
            Ảnh hưởng
          </TabBtn>
        </nav>

        {/* Map background */}
        <div className="absolute inset-0 z-0">
          <img
            src={worldMap}
            alt="Bản đồ thế giới truyện"
            className="h-full w-full object-cover opacity-60 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background/70" />
        </div>

        {/* Compass */}
        <div className="absolute right-8 top-24 z-20 grid size-12 place-items-center rounded-full border border-border bg-panel/60 backdrop-blur">
          <Compass className="size-5 text-muted-foreground" />
        </div>

        {/* Routes layer */}
        {tab !== "influence" && (
          <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
            <polyline
              points={route.map(([x, y]) => `${x},${y}`).join(" ")}
              fill="none"
              stroke="oklch(0.82 0.14 200)"
              strokeWidth="0.25"
              strokeOpacity="0.7"
              className="dash-flow"
              vectorEffect="non-scaling-stroke"
              style={{ strokeWidth: 1.5 } as React.CSSProperties}
            />
          </svg>
        )}

        {/* Pins */}
        <div className="absolute inset-0 z-20">
          {locations.map((loc) => (
            <Pin key={loc.id} loc={loc} active={selected === loc.id} onClick={() => setSelected(loc.id)} />
          ))}
        </div>

        {/* Map controls */}
        <div className="absolute bottom-24 right-8 z-20 flex flex-col gap-1 overflow-hidden rounded-lg border border-border bg-panel/80 backdrop-blur-xl">
          <button className="grid size-10 place-items-center text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground">
            <Plus className="size-4" />
          </button>
          <div className="h-px bg-border" />
          <button className="grid size-10 place-items-center text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground">
            <Minus className="size-4" />
          </button>
          <div className="h-px bg-border" />
          <button className="grid size-10 place-items-center text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground">
            <Crosshair className="size-4" />
          </button>
        </div>

        {/* Status bar */}
        <div className="relative z-10 mt-auto flex h-12 items-center justify-between border-t border-border bg-background/80 px-6 backdrop-blur">
          <div className="flex items-center gap-6">
            <Stat label="Điểm đến" value="7" />
            <Stat label="Sự kiện" value="6" />
            <Stat label="Hành trình" value="~210 ngày" />
          </div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Arc 1 · Chương 1—100 · Hàn Lập
          </div>
        </div>
      </main>
      <RightPanel selectedId={selected} />
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full px-5 py-1.5 text-xs font-medium transition-all ${
        active
          ? "bg-primary text-primary-foreground shadow-[0_0_14px_oklch(0.82_0.14_200/0.4)]"
          : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function Pin({
  loc,
  active,
  onClick,
}: {
  loc: (typeof locations)[number];
  active: boolean;
  onClick: () => void;
}) {
  const Icon = loc.type === "sect" ? Building2 : loc.type === "city" ? Building2 : loc.type === "event" ? Sparkles : Mountain;
  const color = loc.type === "sect" ? "primary" : loc.type === "event" ? "accent" : "muted-foreground";
  return (
    <button
      onClick={onClick}
      style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
      className="group absolute -translate-x-1/2 -translate-y-1/2"
    >
      <div className="relative flex flex-col items-center">
        <div
          className={`grid size-8 place-items-center rounded-lg border backdrop-blur transition-all ${
            active
              ? "border-primary bg-primary/20 text-primary pulse-pin scale-110"
              : `border-border bg-panel/80 text-${color} group-hover:border-primary/50 group-hover:scale-105`
          }`}
        >
          <Icon className="size-4" />
        </div>
        <div className="mt-1.5 whitespace-nowrap rounded bg-background/70 px-2 py-0.5 text-[10px] font-medium tracking-wide text-foreground backdrop-blur">
          {loc.name}
        </div>
        <div className="font-mono text-[9px] text-muted-foreground">Ch. {loc.ch}</div>
      </div>
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-display text-base text-foreground">{value}</div>
      <div className="text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
    </div>
  );
}

/* ------------------------- LEFT SIDEBAR ------------------------- */

function LeftSidebar() {
  const layers = [
    { id: "region", label: "Vùng / Lãnh thổ", on: true },
    { id: "sect", label: "Môn phái", on: true },
    { id: "route", label: "Tuyến di chuyển", on: true },
    { id: "sub", label: "Địa điểm phụ", on: false },
    { id: "qi", label: "Mật độ linh khí", on: false },
  ];
  return (
    <aside className="anim-fade-up z-20 flex w-72 flex-col border-r border-border bg-panel/40 backdrop-blur-md">
      <div className="border-b border-border p-6">
        <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          <ScrollText className="size-3" />
          Bản Đồ Thế Giới
        </div>
        <div className="font-display text-2xl italic text-accent">Pathfinder AI</div>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Khám phá địa điểm, tuyến đường và sự kiện trong thế giới truyện.
        </p>
      </div>

      <div className="flex-1 space-y-7 overflow-y-auto p-6">
        <Section title="Lớp Bản Đồ">
          <div className="space-y-2">
            {layers.map((l) => (
              <label key={l.id} className="group flex cursor-pointer items-center gap-3">
                <div
                  className={`grid size-4 place-items-center rounded border transition-colors ${
                    l.on ? "border-primary/50 bg-primary/10" : "border-border bg-transparent"
                  }`}
                >
                  {l.on && <div className="size-1.5 rounded-sm bg-primary" />}
                </div>
                <span className={`text-sm transition-colors ${l.on ? "text-foreground" : "text-muted-foreground"} group-hover:text-primary`}>
                  {l.label}
                </span>
              </label>
            ))}
          </div>
        </Section>

        <Section title="Hành trình nhân vật">
          <div className="flex items-center justify-between rounded-lg border border-border bg-white/[0.03] p-2.5">
            <div className="flex items-center gap-3">
              <img src={hanLap} alt="Hàn Lập" className="size-8 rounded-full object-cover ring-1 ring-primary/40" />
              <div>
                <div className="text-xs font-semibold">Hàn Lập</div>
                <div className="font-mono text-[10px] text-muted-foreground">Trúc Cơ Kỳ</div>
              </div>
            </div>
            <button className="text-muted-foreground hover:text-foreground">
              <X className="size-3.5" />
            </button>
          </div>
        </Section>

        <Section title="Giai đoạn truyện">
          <button className="flex w-full items-center justify-between rounded border border-border bg-panel px-3 py-2 text-xs hover:border-primary/50">
            <span>Arc 1: Thất Huyền Môn (1—100)</span>
            <ChevronDown className="size-3" />
          </button>
        </Section>

        <Section title="Độ tin cậy">
          <div className="flex gap-1 rounded border border-border bg-panel p-1">
            <button className="flex-1 rounded bg-primary/15 py-1.5 text-[11px] font-medium text-primary">Chắc chắn</button>
            <button className="flex-1 py-1.5 text-[11px] text-muted-foreground hover:text-foreground">Suy luận</button>
            <button className="flex-1 py-1.5 text-[11px] text-muted-foreground hover:text-foreground">Chưa rõ</button>
          </div>
        </Section>
      </div>

      <div className="border-t border-border p-4 space-y-2">
        <button className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground shadow-[0_0_18px_oklch(0.82_0.14_200/0.35)] transition-all hover:brightness-110">
          <Sparkles className="size-3.5" />
          Tư vấn AI
        </button>
        <button className="flex w-full items-center justify-center gap-2 py-2 text-[11px] text-muted-foreground hover:text-foreground">
          <RotateCcw className="size-3" /> Đặt lại bộ lọc
        </button>
      </div>
    </aside>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{title}</div>
      {children}
    </section>
  );
}

/* ------------------------- RIGHT PANEL ------------------------- */

const sectDetail = {
  id: "that-huyen-mon",
  badge: "Môn phái",
  name: "Thất Huyền Môn",
  loc: "Ngoại vực Việt Quốc",
  mentions: 858,
  startCh: 1,
  endCh: 182,
  internal: [
    { name: "Thần Thủ Cốc", role: "Căn cứ" },
    { name: "Luyện Cốt Nhai", role: "Nơi tôi luyện" },
    { name: "Thất Tuyệt Điện", role: "Nghị sự" },
  ],
  characters: ["Hàn Lập", "Mặc Đại Phu", "Lệ Phi Vũ"],
  quotes: [
    {
      ch: "Chương 1",
      text: "…Hàn Lập ngẩng đầu nhìn lên núi, chỉ thấy mây mù lượn lờ bao quanh những ngọn núi khổng lồ. Nơi đây chính là Thất Huyền Môn, một trong những đại môn phái của kinh Châu…",
    },
    {
      ch: "Chương 15",
      text: "Từ Thất Huyền Môn đi về phía tây khoảng trăm dặm, chính là Gia Nguyên Thành sầm uất…",
    },
  ],
  ai: "Nơi khởi đầu định mệnh. Một môn phái thế tục che giấu bí mật tu tiên — Mặc Đại Phu chính là biến số then chốt với hành trình Hàn Lập.",
};

function RightPanel({ selectedId }: { selectedId: string }) {
  const data = sectDetail; // single demo entity
  return (
    <aside className="anim-slide-in z-20 flex w-96 flex-col overflow-y-auto border-l border-border bg-panel">
      <header className="space-y-4 p-7 pb-5">
        <div className="flex items-center gap-2">
          <span className="rounded border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-tight text-primary">
            {data.badge}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            ID: SECT_004
          </span>
        </div>
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight">{data.name}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            <MapIcon className="mr-1 inline size-3" />
            {data.loc} · {data.mentions} lượt nhắc
          </p>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
          <Cell label="Chương xuất hiện đầu" value={`Chương ${data.startCh}`} />
          <Cell label="Chương cuối (hiện tại)" value={`Chương ${data.endCh}`} />
        </div>
      </header>

      <PanelSection title="Cấu trúc nội bộ">
        <div className="space-y-1.5">
          {data.internal.map((it) => (
            <div
              key={it.name}
              className="group flex cursor-pointer items-center justify-between rounded-md border border-border bg-background/40 px-3 py-2.5 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-2.5">
                <div className="grid size-7 place-items-center rounded bg-primary/10 text-primary">
                  <Building2 className="size-3.5" />
                </div>
                <span className="text-sm group-hover:text-primary">{it.name}</span>
              </div>
              <span className="text-[10px] text-muted-foreground">{it.role}</span>
            </div>
          ))}
        </div>
      </PanelSection>

      <PanelSection title="Nhân vật liên quan">
        <div className="flex flex-wrap gap-1.5">
          {data.characters.map((c) => (
            <span
              key={c}
              className="rounded-full border border-border bg-background/40 px-2.5 py-1 text-[11px] hover:border-primary/40 hover:text-primary"
            >
              {c}
            </span>
          ))}
        </div>
      </PanelSection>

      <PanelSection title="Nhận định AI" accent>
        <div className="relative overflow-hidden rounded-lg border border-accent/20 bg-accent/5 p-4">
          <Sparkles className="absolute right-3 top-3 size-3.5 text-accent/60" />
          <p className="pr-6 text-xs italic leading-relaxed text-accent/90">"{data.ai}"</p>
        </div>
      </PanelSection>

      <PanelSection title="Bằng chứng trích xuất" action="Xem tất cả">
        <div className="space-y-3">
          {data.quotes.map((q) => (
            <div key={q.ch} className="relative rounded-md bg-background/40 p-4 pl-5">
              <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded bg-primary/50" />
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
                <ScrollText className="size-3" /> {q.ch}
              </div>
              <p className="text-xs italic leading-relaxed text-foreground/85">{q.text}</p>
              <button className="mt-2 text-[10px] font-medium text-primary hover:underline">
                Mở trong trình đọc →
              </button>
            </div>
          ))}
        </div>
      </PanelSection>

      <footer className="mt-auto border-t border-border p-5">
        <div className="grid grid-cols-3 gap-2">
          <FooterBtn icon={<ScrollText className="size-3.5" />} label="Hồ sơ" />
          <FooterBtn icon={<Sword className="size-3.5" />} label="Timeline" />
          <FooterBtn icon={<Network className="size-3.5" />} label="Graph" primary />
        </div>
      </footer>
    </aside>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-panel p-3.5">
      <div className="mb-1 text-[9px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}

function PanelSection({
  title,
  children,
  accent,
  action,
}: {
  title: string;
  children: React.ReactNode;
  accent?: boolean;
  action?: string;
}) {
  return (
    <section className="space-y-3 border-t border-border px-7 py-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          <span className={`size-1 ${accent ? "bg-accent" : "bg-primary"}`} />
          {title}
        </div>
        {action && <button className="text-[10px] text-primary hover:underline">{action}</button>}
      </div>
      {children}
    </section>
  );
}

function FooterBtn({ icon, label, primary }: { icon: React.ReactNode; label: string; primary?: boolean }) {
  return (
    <button
      className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-[11px] font-medium transition-colors ${
        primary
          ? "bg-primary/15 text-primary border border-primary/30 hover:bg-primary/25"
          : "border border-border bg-background/40 text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
