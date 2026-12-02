"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built (interim for live updates)
// Interim for live updates: the public cannot read the reports table, so Realtime on it would send
// nothing. Re-reading the page every minute, only while it is visible, keeps the board fresh and light.
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AutoRefresh({ everySeconds = 60 }: { everySeconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, everySeconds * 1000);
    return () => clearInterval(id);
  }, [router, everySeconds]);
  return null;
}
