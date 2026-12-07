// FEATURE: live-clock | OWNER: Alexander | STATUS: built (demo data)
// The register as plain DOM, for Leaflet pins, where one React tree per pin would be heavy.
// It uses the same CSS classes as Register.tsx, so both look identical. Only textContent, classes
// and a CSS variable are written, never HTML built from data.
import type { ReportStatus } from "@/lib/schemas/report";
import { registerGroups, wheelPosition, WHEEL_SNAP_MS, type RegisterGroup, type RegisterSize, type RegisterUnit } from "./registerModel";

export { liveAgeFromTick, subscribeTick } from "./tickStore";

export type RegisterLabels = Record<RegisterUnit, string>;
export type RegisterElementOptions = {
  /** The live age in seconds now. Use liveAgeFromTick() for it. */
  ageSeconds: number;
  status: ReportStatus;
  /** The d / h / m / s labels from the dictionary (clock.d to clock.s). */
  labels: RegisterLabels;
  /** Start compact (largest unit only). Default false. */
  compact?: boolean;
  /** The size used when not compact. Default "row". */
  size?: "large" | "row";
};
export type RegisterElement = {
  /** A presentational element (aria-hidden): give the map marker its own aria-label. */
  el: HTMLElement;
  /** Show this live age. Call it from one subscribeTick() listener for every pin. */
  update(ageSeconds: number): void;
  setCompact(compact: boolean): void;
  setStatus(status: ReportStatus): void;
  destroy(): void;
};

type Wheel = { frame: HTMLElement; strip: HTMLElement; shown: number; timer?: ReturnType<typeof setTimeout> };

function make(tag: "span", className: string): HTMLElement {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

function buildWheel(): Wheel {
  const frame = make("span", "reg-digit");
  const strip = make("span", "reg-strip");
  for (const digit of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) {
    const cell = make("span", "reg-cell");
    cell.textContent = String(digit);
    strip.append(cell);
  }
  strip.style.setProperty("--d", "0");
  frame.append(strip);
  return { frame, strip, shown: 0 };
}

function rollWheel(wheel: Wheel, value: number) {
  if (value === wheel.shown) return;
  clearTimeout(wheel.timer);
  delete wheel.strip.dataset.snap;
  wheel.strip.style.setProperty("--d", String(wheelPosition(wheel.shown, value)));
  if (wheel.shown === 9 && value === 0) {
    wheel.timer = setTimeout(() => {
      wheel.strip.dataset.snap = "true";
      wheel.strip.style.setProperty("--d", "0");
    }, WHEEL_SNAP_MS);
  }
  wheel.shown = value;
}

export function createRegisterElement(options: RegisterElementOptions): RegisterElement {
  let compact = options.compact ?? false;
  let status = options.status;
  let lastAge = options.ageSeconds;
  let signature = "";
  let wheels: Wheel[][] = [];

  const el = make("span", "reg");
  const face = make("span", "reg-face");
  face.setAttribute("aria-hidden", "true");
  el.append(face);

  const size = (): RegisterSize => (compact ? "compact" : (options.size ?? "row"));
  const open = () => status !== "fixed";

  function applyFrame() {
    el.className = `reg reg-${size()}`;
    el.dataset.status = status;
    el.dataset.open = String(open());
  }

  // Rebuilt only when the shape changes (compact switch, a new unit, a longer day count), never per tick.
  function rebuild(groups: RegisterGroup[]) {
    for (const group of wheels) for (const wheel of group) clearTimeout(wheel.timer);
    const disc = make("span", "reg-disc");
    disc.append(make("span", "reg-disc-turn"));
    const nodes: Node[] = [disc];
    wheels = groups.map((group) => {
      const groupEl = make("span", group.smUp ? "reg-group reg-sm-up" : "reg-group");
      const wheelsEl = make("span", "reg-wheels");
      const built = [...group.text].map(() => buildWheel());
      for (const wheel of built) wheelsEl.append(wheel.frame);
      const unit = make("span", "reg-unit");
      unit.textContent = options.labels[group.unit];
      groupEl.append(wheelsEl, unit);
      nodes.push(groupEl);
      return built;
    });
    face.replaceChildren(...nodes);
  }

  function render() {
    const groups = registerGroups(size(), lastAge, open());
    const next = `${size()}|${groups.map((g) => `${g.unit}${g.text.length}${g.smUp ? "s" : ""}`).join(",")}`;
    if (next !== signature) {
      signature = next;
      rebuild(groups);
    }
    groups.forEach((group, groupIndex) => {
      [...group.text].forEach((char, index) => rollWheel(wheels[groupIndex][index], Number(char)));
    });
    applyFrame();
  }

  render();

  return {
    el,
    update(ageSeconds) {
      if (ageSeconds === lastAge) return;
      lastAge = ageSeconds;
      render();
    },
    setCompact(next) {
      if (next === compact) return;
      compact = next;
      render();
    },
    setStatus(next) {
      if (next === status) return;
      status = next;
      render();
    },
    destroy() {
      for (const group of wheels) for (const wheel of group) clearTimeout(wheel.timer);
      el.remove();
    },
  };
}
