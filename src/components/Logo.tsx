// The Takda mark: a map pin (a report has a place) whose head is a clock (it has a time).
// Drawn with currentColor and the river token so it follows the page colours; no brand fonts or images.
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width={size} height={size} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 30C16 30 5 20.5 5 13a11 11 0 0 1 22 0c0 7.5-11 17-11 17z" stroke="currentColor" strokeWidth="2.6" />
      <path d="M16 7.5V13l3.6 2.4" stroke="var(--color-river)" strokeWidth="2.6" />
    </svg>
  );
}
