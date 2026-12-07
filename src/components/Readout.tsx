// FEATURE: live-clock | OWNER: Nizon | STATUS: built
// A figure that does not run, for statistics and counts. The visible figure is hidden from screen
// readers, which get the written sentence instead.
export type ReadoutGroup = { value: number | string; unit?: string };

export function Readout({
  groups,
  size = "lg",
  spoken,
}: {
  groups: ReadoutGroup[];
  size?: "lg" | "sm";
  // Text for screen readers. Empty string means the readout is purely decorative.
  spoken?: string;
}) {
  const text = spoken ?? groups.map((group) => `${group.value}${group.unit ? ` ${group.unit}` : ""}`).join(" ");
  return (
    <span className={`reg readout-${size}`}>
      <span className="reg-face" aria-hidden="true">
        {groups.map((group, index) => (
          <span key={index} className="reg-group">
            <span>{group.value}</span>
            {group.unit ? <span className="reg-unit ms-1 text-sm font-semibold text-soft">{group.unit}</span> : null}
          </span>
        ))}
      </span>
      {text ? <span className="sr-only">{text}</span> : null}
    </span>
  );
}
