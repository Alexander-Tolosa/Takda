// FEATURE: public-board | OWNER: Deghne | STATUS: built
// The Takda mark: a clock inside the board's map pin, drawn in the text colour.
// Master artwork and the other versions are in design/logo/.
// The preloader moves the hands, so the parts are named here once.
export const LOGO_OUTLINE = "M128 243.8L60.1 175.9A96 96 0 1 1 195.9 175.9Z";
export const LOGO_PIN = `${LOGO_OUTLINE}M128 46A62 62 0 1 0 128.1 46Z`;
export const LOGO_MINUTE = "M117 72A11 11 0 0 1 139 72V108A11 11 0 0 1 117 108Z";
export const LOGO_HOUR = "M133.5 98.47L159.48 113.47A11 11 0 0 1 148.48 132.53L122.5 117.53A11 11 0 0 1 133.5 98.47Z";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg aria-hidden="true" viewBox="8 8 240 240" width={size} height={size} fill="currentColor">
      <path fillRule="evenodd" d={LOGO_PIN} />
      <path d={LOGO_MINUTE + LOGO_HOUR} />
    </svg>
  );
}
