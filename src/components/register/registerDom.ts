// FEATURE: live-clock | OWNER: Alexander | STATUS: built
// The register as plain DOM, for Leaflet pins, where one React tree per pin would be heavy.
// It uses the same CSS classes as Register.tsx. Only textContent and classes are written, never HTML
// built from data.
import type { ReportStatus } from "@/lib/schemas/report";
import { registerGroups, type RegisterGroup, type RegisterSize, type RegisterUnit } from "./registerModel";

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

function make(className: string): HTMLElement {
  const node = document.createElement("span");
  node.className = className;
  return node;
}

export function createRegisterElement(options: RegisterElementOptions): RegisterElement {
  let compact = options.compact ?? false;
  let status = options.status;
  let lastAge = options.ageSeconds;
  let signature = "";
  let figures: HTMLElement[] = [];

  const el = make("reg");
  const face = make("reg-face");
  face.setAttribute("aria-hidden", "true");
  el.append(face);

  const size = (): RegisterSize => (compact ? "compact" : (options.size ?? "row"));

  // Rebuilt only when the shape changes (compact switch or a new unit), never per tick.
  function rebuild(groups: RegisterGroup[]) {
    figures = [];
    face.replaceChildren(
      ...groups.map((group) => {
        const groupEl = make(group.smUp ? "reg-group reg-sm-up" : "reg-group");
        const figure = make("reg-num");
        const unit = make("reg-unit");
        unit.textContent = options.labels[group.unit];
        groupEl.append(figure, unit);
        figures.push(figure);
        return groupEl;
      }),
    );
  }

  function render() {
    const groups = registerGroups(size(), lastAge, status !== "fixed");
    const next = `${size()}|${groups.map((g) => g.unit).join(",")}`;
    if (next !== signature) {
      signature = next;
      rebuild(groups);
    }
    groups.forEach((group, index) => {
      figures[index].textContent = group.text;
    });
    el.className = `reg reg-${size()}`;
    el.dataset.status = status;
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
      el.remove();
    },
  };
}
