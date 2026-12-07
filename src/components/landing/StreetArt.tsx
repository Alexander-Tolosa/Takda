// FEATURE: public-board | OWNER: Deghne | STATUS: built
// A drawn side street, twice: with a pothole, and with it patched. It stands in for the two proof
// photos, and the page labels it as an example. Colours come from landing.css.
const HOLE = "m792 706 70-22 52 14 74-8 50 38-18 40 22 24-80 20-58-8-66 12-72-30 14-34-24-22Z";

export function StreetArt({ fixed }: { fixed: boolean }) {
  return (
    <svg className="lp-street" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect className="st-sky" width="1600" height="900" />
      {/* Rooftops across the way. */}
      <path className="st-far" d="M0 470V340l90-52 90 52v-38h130v70l110-64 120 70v-96h150v110l80-46 96 55v-78h120v60l104-62 112 66v-90h140v76l88-50 170 98v100Z" />
      {/* Houses nearer the street. */}
      <path className="st-near" d="M0 540V350l170-90 170 90v190ZM390 540V400h230v140ZM1130 540V335l150-80 150 80v205ZM1450 540V400h150v140Z" />
      <g className="st-window">
        <rect x="90" y="400" width="46" height="60" rx="3" />
        <rect x="210" y="400" width="46" height="60" rx="3" />
        <rect x="1205" y="385" width="46" height="60" rx="3" />
        <rect x="1315" y="385" width="46" height="60" rx="3" />
      </g>
      <path className="st-wire" d="M0 168Q430 230 842 152T1600 132M0 204Q440 272 842 190T1600 180" />

      {/* Sidewalk, then the road. */}
      <path className="st-walk" d="M0 530h1600v40H0Z" />
      <path className="st-road" d="M0 570h1600v330H0Z" />
      <path className="st-mark" d="M60 590h150l-6 14H52ZM380 590h150l-2 14H376ZM700 590h150l2 14H700ZM1020 590h150l6 14h-152ZM1340 590h150l10 14h-152Z" />

      {/* Shifted so the hole sits at the middle of the picture: the resting split then crosses it at every width. */}
      <g transform="translate(-99 0)">
      {fixed ? (
        <>
          <path className="st-patch" d="M776 678h262l28 128H748Z" />
          <circle className="st-done" cx="836" cy="740" r="40" />
          <path className="st-tick" d="m817 740 14 14 26-27" />
        </>
      ) : (
        <>
          <path className="st-hole" d={HOLE} />
          <path className="st-rim" d={HOLE} />
          {/* A warning cone someone left beside it. */}
          <path className="st-cone" d="m1096 652 18-2 30 116h-78ZM1052 766h106v16h-106Z" />
          <path className="st-cone-band" d="M1089 690h32l6 24h-44Z" />
        </>
      )}
      </g>
    </svg>
  );
}
