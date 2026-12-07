// FEATURE: public-board | OWNER: Deghne | STATUS: built
// Iloilo City as a drawn plane: water, streets and main roads from OpenStreetMap, made by
// scripts/city-lines.mjs. Children are placed on it by percentage, so they sit on the right street.
import type { CSSProperties, ReactNode } from "react";
import { ILOILO_BOX } from "@/lib/rules/geo";
import { projectPoint } from "@/lib/rules/project";

export const CITY_CENTRE = { lat: 10.7202, lng: 122.5621 };

export function placeOnCity(point: { lat: number; lng: number }): CSSProperties {
  const { x, y } = projectPoint(point, ILOILO_BOX);
  return { left: `${x * 100}%`, top: `${y * 100}%` };
}

export function CityPlane({ focus = CITY_CENTRE, children }: { focus?: { lat: number; lng: number }; children?: ReactNode }) {
  const { x, y } = projectPoint(focus, ILOILO_BOX);
  return (
    // --px and --py say which spot of the city stays put when the plane is zoomed.
    <div className="lp-plane" style={{ "--px": x, "--py": y } as CSSProperties}>
      {/* The map is flat on purpose: a 3D tilt flickered and left unpainted strips on some graphics
          cards. The three drawings share one sheet so its edge fade covers them together. */}
      <div className="lp-ground">
        {["water", "streets", "roads"].map((layer) => (
          // Plain <img>: these are small vector files, so image optimisation has nothing to do.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={layer} src={`/landing/${layer}.svg`} alt="" className={`lp-layer lp-layer-${layer}`} decoding="async" />
        ))}
      </div>
      {children}
    </div>
  );
}
