// FEATURE: preloader | OWNER: Deghne | STATUS: built
// "Set the Time", drawn with GSAP: the logo's outline draws itself, then both hands swing once round
// and settle on the logo's own time, again and again. Only loadMotion.ts imports this file, so GSAP
// stays out of every page's first download.
import gsap from "gsap";

// The middle of the clock face, in the logo's own units.
const FACE = { svgOrigin: "128 108" };

/** Starts the motion on a TakdaLoader drawing and returns how to stop it. */
export function setTheTime(root: SVGSVGElement, withIntro: boolean): () => void {
  const pick = gsap.utils.selector(root);
  const [pin, line, minute, hour] = [pick(".loader-pin"), pick(".loader-line"), pick(".loader-minute"), pick(".loader-hour")];

  const swing = gsap
    .timeline({ repeat: -1, repeatDelay: 0.55 })
    .fromTo(minute, { rotation: 0, ...FACE }, { rotation: 360, ...FACE, duration: 1.15, ease: "back.inOut(1.25)" })
    .fromTo(hour, { rotation: 0, ...FACE }, { rotation: 360, ...FACE, duration: 1.3, ease: "back.inOut(1.1)" }, 0.12);

  // The button's icon has only the hands.
  if (line.length === 0) return () => swing.kill();

  const all = gsap.timeline();
  if (withIntro) {
    all
      .set(pin, { autoAlpha: 0 })
      .fromTo(line, { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" })
      .to(pin, { autoAlpha: 1, duration: 0.2 })
      .to(line, { opacity: 0, duration: 0.2 }, "<")
      .add(swing, "-=0.12");
  } else {
    // An earlier run may have stopped halfway through its intro.
    all.set(pin, { autoAlpha: 1 }).set(line, { opacity: 0 }).add(swing, 0);
  }
  return () => all.kill();
}
