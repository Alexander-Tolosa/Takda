// FEATURE: live-clock | OWNER: Nizon | STATUS: built (demo data)
// A register that shows a reading and does not run: white wheel windows in the bakelite capsule,
// with no turning disc and no ticking. Used for statistics and counts, which are figures, not live
// clocks. The wheels are decoration; the number is also written for screen readers.
export type ReadoutGroup = { value: number | string; digits?: number; unit?: string };

export function Readout({
  groups,
  size = "lg",
  disc = false,
  spoken,
}: {
  groups: ReadoutGroup[];
  size?: "lg" | "sm";
  // A still aluminium disc, for a register that is stuck (the not-found page).
  disc?: boolean;
  // Text for screen readers. Empty string means the readout is purely decorative.
  spoken?: string;
}) {
  const text = spoken ?? groups.map((group) => `${group.value}${group.unit ? ` ${group.unit}` : ""}`).join(" ");
  return (
    <span className={`reg readout-${size}`}>
      <span className="reg-face" aria-hidden="true">
        {disc ? (
          <span className="reg-disc">
            <span className="reg-disc-turn" />
          </span>
        ) : null}
        {groups.map((group, index) => {
          const chars = typeof group.value === "number" ? String(group.value).padStart(group.digits ?? 1, "0") : group.value;
          return (
            <span key={index} className="reg-group">
              <span className="reg-wheels">
                {[...chars].map((char, place) =>
                  char === "." ? (
                    <span key={place} className="reg-point">
                      .
                    </span>
                  ) : (
                    <span key={place} className="reg-digit">
                      <span className="reg-cell">{char}</span>
                    </span>
                  ),
                )}
              </span>
              {group.unit ? <span className="reg-unit">{group.unit}</span> : null}
            </span>
          );
        })}
      </span>
      {text ? <span className="sr-only">{text}</span> : null}
    </span>
  );
}
