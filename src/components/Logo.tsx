// FEATURE: public-board | OWNER: Deghne | STATUS: built
// The Takda mark: a ring and a clock hand. The ring follows the text colour (wheel white on the
// bakelite header and sidebar) and the hand is aluminium, because amber is kept for Received.
// Only place it on a dark surface: aluminium on a light ground is below 3:1.
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width={size} height={size}>
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M16 8v8l5 3" fill="none" stroke="var(--color-alu)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
