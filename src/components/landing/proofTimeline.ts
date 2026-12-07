// FEATURE: public-board | OWNER: Deghne | STATUS: built
// The example repair in the proof section, as a pure function of scroll progress (0 to 1). The 3D
// scene draws whatever this returns, so the story is decided here and can be tested.
// ACK and FIXED match the clock's CSS keyframes (lp-clock-colour, lp-step-two, lp-step-three in
// landing.css): the road and the clock change state at the same moment.

export const ACK = 0.22;
export const FIXED = 0.7;

export type ProofPhase = "received" | "acknowledged" | "fixed";

export type ProofFrame = {
  phase: ProofPhase;
  /** Standing water in the hole: 1 full, 0 drained. */
  water: number;
  /** Loose rim chunks: 1 in place, 0 sunk out of sight. */
  chunks: number;
  /** Traffic cones: 0 up out of view, 1 standing on the road. */
  cones: number;
  /** Fresh asphalt: 0 empty hole, 1 level with the road. */
  patch: number;
  /** The roller's pass across the patch: 0 not started, 1 finished. Hidden outside (0, 1). */
  roller: number;
  /** Wet shine on the new asphalt: 1 freshly laid, 0 dry. */
  gloss: number;
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
// 0 before `from`, 1 after `to`, eased in between.
const span = (p: number, from: number, to: number) => clamp((p - from) / (to - from));
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function proofFrame(progress: number): ProofFrame {
  const p = clamp(Number.isFinite(progress) ? progress : 1);
  return {
    phase: p < ACK ? "received" : p < FIXED ? "acknowledged" : "fixed",
    water: 1 - easeInOut(span(p, 0.4, 0.5)),
    chunks: 1 - easeInOut(span(p, 0.42, 0.52)),
    // The crew sets cones once the report is acknowledged and takes them away as it is fixed.
    cones: easeOut(span(p, ACK, 0.3)) * (1 - easeInOut(span(p, 0.63, FIXED))),
    patch: easeOut(span(p, 0.44, 0.58)),
    roller: easeInOut(span(p, 0.56, 0.68)),
    gloss: 1 - span(p, 0.58, FIXED),
  };
}
