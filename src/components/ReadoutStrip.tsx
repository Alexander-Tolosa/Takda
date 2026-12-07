// FEATURE: live-clock | OWNER: Nizon | STATUS: built (demo data)
import { Readout } from "./Readout";

// A strip of small counts, each a wheel readout over its stamped label. Hairlines between cells.
export function ReadoutStrip({ items }: { items: { label: string; value: number; size?: "lg" | "sm" }[] }) {
  return (
    <dl className="readout-strip" data-count={items.length}>
      {items.map((item) => (
        <div key={item.label} className="readout-cell">
          <dt className="readout-label">{item.label}</dt>
          <dd>
            <Readout groups={[{ value: item.value, digits: 2 }]} size={item.size ?? "lg"} spoken={String(item.value)} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
