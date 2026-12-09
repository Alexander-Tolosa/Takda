// FEATURE: barangay-filter | OWNER: Nizon | STATUS: built
import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

// The one dropdown style. It stays a native select, so the phone's own picker opens, but the
// arrow is ours and a long option is cut with an ellipsis instead of widening the page at 320 px.
export function Select({ className = "", children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative w-full min-w-0">
      <select {...props} className={`field cursor-pointer appearance-none truncate pr-10 ${className}`}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink" />
    </div>
  );
}
