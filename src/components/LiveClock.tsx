"use client";
// FEATURE: live-clock | OWNER: Nizon | STATUS: built
// The server decides the age. This component only adds the time that has passed since the page
// arrived, measured with performance.now() so a wrong device date cannot change the clock.
import { useState, useSyncExternalStore } from "react";
import { liveAgeSeconds, splitDuration } from "@/lib/rules/clock";
import type { PublicReport } from "@/lib/schemas/report";
import { useT } from "@/lib/i18n/client";

// One shared timer for every clock on the page, instead of one timer per row.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) timer = setInterval(() => listeners.forEach((notify) => notify()), 1000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearInterval(timer);
  };
}
const nowSecond = () => Math.floor(performance.now() / 1000);
const serverSecond = () => 0;

type Props = {
  report: Pick<PublicReport, "age_seconds" | "status">;
  size?: "large" | "row";
};

const pad = (n: number) => String(n).padStart(2, "0");

// A new age from the server remounts the clock (key), so it restarts from that age, never the old one.
export function LiveClock(props: Props) {
  return <RunningClock key={props.report.age_seconds} {...props} />;
}

function RunningClock({ report, size = "row" }: Props) {
  const t = useT();
  const second = useSyncExternalStore(subscribe, nowSecond, serverSecond);
  // When this age arrived, on the page's own monotonic timer (not the device date).
  const [arrivedMs] = useState(() => performance.now());
  const elapsedMs = second === 0 ? 0 : Math.max(0, second * 1000 - arrivedMs);
  const total = liveAgeSeconds(report, elapsedMs);
  const { days, hours, minutes, seconds } = splitDuration(total);
  const running = report.status !== "fixed";

  const unit = (key: "clock.d" | "clock.h" | "clock.m" | "clock.s") => (
    <span className={size === "large" ? "ml-0.5 mr-2 text-base font-bold text-soft sm:text-xl" : "ml-0.5 mr-1.5 text-sm font-semibold text-soft"}>
      {t(key)}
    </span>
  );

  // The ticking text is hidden from screen readers; they get a calm sentence that changes rarely.
  const spoken = t("clock.sr", { d: days, h: hours, m: minutes });

  if (size === "large") {
    return (
      <div className="clock-digits text-ink" style={{ fontSize: "var(--text-clock)" }}>
        <span aria-hidden="true">
          {days}
          {unit("clock.d")}
          {pad(hours)}
          {unit("clock.h")}
          {pad(minutes)}
          {unit("clock.m")}
          {running ? (
            <>
              {pad(seconds)}
              {unit("clock.s")}
            </>
          ) : null}
        </span>
        <span className="sr-only">{spoken}</span>
      </div>
    );
  }

  return (
    <span className="clock-digits font-display text-2xl font-extrabold text-ink sm:text-3xl">
      <span aria-hidden="true">
        {days}
        {unit("clock.d")}
        {pad(hours)}
        {unit("clock.h")}
        <span className="hidden sm:inline">
          {pad(minutes)}
          {unit("clock.m")}
        </span>
      </span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
