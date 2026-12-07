// FEATURE: public-board | OWNER: Nizon | STATUS: built (demo data)
// One map pin as plain DOM, built once per report: a status seal, the register, a count badge and a
// stem whose tip is the exact location. Leaflet gets this element as the marker icon. Only
// textContent, classes and attributes are written, never HTML built from report data.
import { createRegisterElement, type RegisterElement, type RegisterLabels } from "@/components/register/registerDom";
import type { ReportStatus } from "@/lib/schemas/report";

const SVG = "http://www.w3.org/2000/svg";

// The same three icons as StatusStamp (lucide inbox, eye, badge-check), as static shapes.
const ICON_SHAPES: Record<ReportStatus, { tag: "path" | "polyline" | "circle"; attrs: Record<string, string> }[]> = {
  received: [
    { tag: "polyline", attrs: { points: "22 12 16 12 14 15 10 15 8 12 2 12" } },
    { tag: "path", attrs: { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" } },
  ],
  acknowledged: [
    { tag: "path", attrs: { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" } },
    { tag: "circle", attrs: { cx: "12", cy: "12", r: "3" } },
  ],
  fixed: [
    {
      tag: "path",
      attrs: {
        d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z",
      },
    },
    { tag: "path", attrs: { d: "m16 9-5.5 5.5L8 12" } },
  ],
};

function drawIcon(status: ReportStatus): SVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  for (const shape of ICON_SHAPES[status]) {
    const node = document.createElementNS(SVG, shape.tag);
    for (const [name, value] of Object.entries(shape.attrs)) node.setAttribute(name, value);
    svg.append(node);
  }
  return svg;
}

export type PinElement = {
  /** The marker icon. Leaflet owns the outer div; this sits inside it. */
  el: HTMLElement;
  /** Null when the pin has no age, so it is a seal only. */
  register: RegisterElement | null;
  setStatus(status: ReportStatus): void;
  setCount(count: number): void;
  setSelected(selected: boolean): void;
  setCompact(compact: boolean): void;
  destroy(): void;
};

export function createPinElement(options: {
  status: ReportStatus;
  ageSeconds?: number;
  count: number;
  labels: RegisterLabels;
  compact: boolean;
}): PinElement {
  const el = document.createElement("span");
  el.className = "pin";
  const cap = document.createElement("span");
  cap.className = "pin-cap";
  const seal = document.createElement("span");
  seal.className = "pin-seal";
  const badge = document.createElement("span");
  badge.className = "pin-count";
  badge.setAttribute("aria-hidden", "true");
  const stem = document.createElement("span");
  stem.className = "pin-stem";

  const register =
    options.ageSeconds === undefined
      ? null
      : createRegisterElement({ ageSeconds: options.ageSeconds, status: options.status, labels: options.labels, compact: options.compact, size: "row" });

  if (!register) el.dataset.bare = "true";
  cap.append(seal);
  if (register) cap.append(register.el);
  cap.append(badge);
  el.append(cap, stem);

  let status = options.status;
  function paintStatus() {
    el.dataset.status = status;
    seal.replaceChildren(drawIcon(status));
    register?.setStatus(status);
  }
  paintStatus();

  function paintCount(count: number) {
    badge.textContent = count > 0 ? `+${count}` : "";
    badge.hidden = count <= 0;
  }
  paintCount(options.count);

  return {
    el,
    register,
    setStatus(next) {
      if (next === status) return;
      status = next;
      paintStatus();
    },
    setCount: paintCount,
    setSelected(selected) {
      el.dataset.selected = String(selected);
    },
    setCompact(compact) {
      register?.setCompact(compact);
    },
    destroy() {
      register?.destroy();
      el.remove();
    },
  };
}

export type GroupElement = {
  el: HTMLElement;
  register: RegisterElement;
  /** Repaints what can change while the same reports are grouped: the oldest member's status, the seals and the count. */
  setState(state: { status: ReportStatus; statuses: ReportStatus[]; count: number; countLabel: string }): void;
  destroy(): void;
};

// A group register: several reports whose pins would overlap, drawn as ONE larger register. A second
// housing edge peeks out behind it (the CSS ::before), the register shows the oldest open member's
// age, a wheel window shows how many, and one seal per distinct status sits at the left.
export function createGroupElement(options: { status: ReportStatus; ageSeconds: number; labels: RegisterLabels }): GroupElement {
  const el = document.createElement("span");
  el.className = "pin pin-group";
  const cap = document.createElement("span");
  cap.className = "pin-cap";
  const seals = document.createElement("span");
  seals.className = "pin-seals";
  const register = createRegisterElement({ ageSeconds: options.ageSeconds, status: options.status, labels: options.labels, compact: false, size: "row" });
  const total = document.createElement("span");
  total.className = "pin-total";
  total.setAttribute("role", "img");
  const stem = document.createElement("span");
  stem.className = "pin-stem";
  cap.append(seals, register.el, total);
  el.append(cap, stem);

  let shown = "";
  return {
    el,
    register,
    setState({ status, statuses, count, countLabel }) {
      el.dataset.status = status;
      register.setStatus(status);
      const signature = statuses.join(",");
      if (signature !== shown) {
        shown = signature;
        seals.replaceChildren(
          ...statuses.map((value) => {
            const seal = document.createElement("span");
            seal.className = "pin-seal";
            seal.dataset.status = value;
            seal.append(drawIcon(value));
            return seal;
          }),
        );
      }
      total.textContent = `×${count}`;
      total.setAttribute("aria-label", countLabel);
    },
    destroy() {
      register.destroy();
      el.remove();
    },
  };
}
