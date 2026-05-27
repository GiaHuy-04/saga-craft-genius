import { ArrowRight } from "lucide-react";

/** Sơ đồ phân nhánh Policy Gate — giải thích cho người dùng vì sao item đi vào auto/raw/needs_human */
export function PolicyGateDiagram() {
  const Node = ({ tone, children }: { tone: "q" | "ok" | "warn" | "bad"; children: React.ReactNode }) => {
    const toneCls =
      tone === "q"   ? "bg-panel border-border" :
      tone === "ok"  ? "bg-success/10 border-success/40 text-success" :
      tone === "warn"? "bg-warning/10 border-warning/40 text-warning" :
                       "bg-destructive/10 border-destructive/40 text-destructive";
    return (
      <div className={`rounded-md border px-3 py-2 text-xs font-medium ${toneCls}`}>{children}</div>
    );
  };
  const Branch = ({ label }: { label: string }) => (
    <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted">
      <ArrowRight className="h-3 w-3" /> {label}
    </div>
  );
  return (
    <div className="rounded-lg border border-border bg-panel/30 p-4">
      <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Sơ đồ chính sách (Luật 5 · 13)</div>
      <div className="flex flex-col gap-2">
        <Node tone="q">① Confidence ≥ 0.85 ?</Node>
        <div className="flex items-center gap-2 pl-4">
          <Branch label="Không" /> <Node tone="warn">→ needs_human (hàng chờ duyệt)</Node>
        </div>
        <div className="flex items-center gap-2 pl-4"><Branch label="Có" /></div>

        <Node tone="q">② sourceSupport = direct ?</Node>
        <div className="flex items-center gap-2 pl-4">
          <Branch label="Không" /> <Node tone="warn">→ publish_with_label (gắn nhãn 'AI suy luận')</Node>
        </div>
        <div className="flex items-center gap-2 pl-4"><Branch label="Có" /></div>

        <Node tone="q">③ valueLevel ≤ profile ?</Node>
        <div className="flex items-center gap-2 pl-4">
          <Branch label="Không (image/graph/map)" /> <Node tone="warn">→ raw_only (giữ evidence, không update canonical)</Node>
        </div>
        <div className="flex items-center gap-2 pl-4"><Branch label="Có" /></div>

        <Node tone="ok">→ auto_publish (AI tự quyết, append add-only)</Node>

        <div className="mt-3 rounded border border-destructive/30 bg-destructive/5 p-2 text-[11px] text-destructive">
          ⛔ Bypass: nếu item là <b>canonical_overwrite</b>, <b>visual_trait_conflict</b>, hoặc <b>realm_regression</b> → ép thẳng <b>needs_human</b> bất kể confidence.
        </div>
      </div>
    </div>
  );
}
