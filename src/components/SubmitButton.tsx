"use client";
// FEATURE: staff-dashboard | OWNER: Nizon | STATUS: built (demo data)
import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

// Disables itself while its form is sending, so a slow network cannot produce a double tap.
export function SubmitButton({ children, pendingLabel, className }: { children: ReactNode; pendingLabel: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}
