"use client";
// FEATURE: live-clock | OWNER: Alexander | STATUS: built
// The clock: plain tabular figures. The server decides the age; this only adds the time since the
// page arrived, measured with performance.now() so a wrong device date cannot change it.
import { useState, useSyncExternalStore } from "react";
import { liveAgeSeconds, splitDuration } from "@/lib/rules/clock";
import type { PublicReport } from "@/lib/schemas/report";
import { useT } from "@/lib/i18n/client";
import { registerGroups, type RegisterSize } from "./registerModel";
import { serverTickSecond, subscribeTick, tickSecond } from "./tickStore";

type RegisterReport = Pick<PublicReport, "age_seconds" | "status">;

// The live age in seconds. Server and first client render both give the server age, so hydration matches.
export function useLiveAgeSeconds(report: RegisterReport, arrivedAt?: number): number {
  const second = useSyncExternalStore(subscribeTick, tickSecond, serverTickSecond);
  // When this age arrived, on the page's own monotonic timer (not the device date).
  const [mountedMs] = useState(() => performance.now());
  const arrivedMs = arrivedAt ?? mountedMs;
  const elapsedMs = second === 0 ? 0 : Math.max(0, second * 1000 - arrivedMs);
  return liveAgeSeconds(report, elapsedMs);
}

// A new age from the server remounts the register (key), so it restarts from that age, never the old one.
// A register that appears after the page loaded needs arrivedAt (performance.now() when its age came
// from the server). Without it, it would start again from that age and run behind.
export function Register({ report, size = "row", arrivedAt }: { report: RegisterReport; size?: RegisterSize; arrivedAt?: number }) {
  return <RunningRegister key={report.age_seconds} report={report} size={size} arrivedAt={arrivedAt} />;
}

function RunningRegister({ report, size, arrivedAt }: { report: RegisterReport; size: RegisterSize; arrivedAt?: number }) {
  const t = useT();
  const total = useLiveAgeSeconds(report, arrivedAt);
  const open = report.status !== "fixed";
  const { days, hours, minutes } = splitDuration(total);
  // The ticking digits are hidden from screen readers; they get a calm sentence that changes once a minute.
  const spoken = t("clock.sr", { d: days, h: hours, m: minutes });

  return (
    <span className={`reg reg-${size}`} data-status={report.status}>
      <span className="reg-face" aria-hidden="true">
        {registerGroups(size, total, open).map((group) => (
          <span key={group.unit} className={`reg-group${group.smUp ? " reg-sm-up" : ""}`}>
            <span className="reg-num">{group.text}</span>
            <span className="reg-unit">{t(size === "large" ? `clock.long.${group.unit}` : `clock.${group.unit}`)}</span>
          </span>
        ))}
      </span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
