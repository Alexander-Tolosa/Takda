// Shared motion for every scene. EASE is GSAP's equivalent of cubic-bezier(0.16, 1, 0.3, 1).
const EASE = "expo.out";
// Frame a 1920x1080 capture in a view of cw x ch: centre (fx, fy) at scale s, clamped so the capture
// always fills the view. Scenes keep s at or under 1.2, so footage is never blown up past 120%.
function view(cw, ch, fx, fy, s) {
  const x = Math.min(0, Math.max(cw - 1920 * s, cw / 2 - fx * s));
  const y = Math.min(0, Math.max(ch - 1080 * s, ch / 2 - fy * s));
  return { x, y, scale: s };
}
const D = (fx, fy, s) => view(1536, 864, fx, fy, s);
const WIDE = { x: 0, y: 0, scale: 0.8 };
function showLabel(tl, sel, at) {
  tl.fromTo(sel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: EASE }, at);
}
function showRing(tl, sel, at) {
  tl.fromTo(sel, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.5, ease: EASE }, at);
}
