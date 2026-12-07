"use client";
// FEATURE: live-clock | OWNER: Alexander | STATUS: built (demo data)
// The signature clock: a bakelite capsule with a turning disc and white wheel windows whose digits
// roll like an odometer. The server decides the age; this only adds the time since the page arrived,
// measured with performance.now() so a wrong device date cannot change it.
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { liveAgeSeconds, splitDuration } from "@/lib/rules/clock";
import type { PublicReport } from "@/lib/schemas/report";
import { useT } from "@/lib/i18n/client";
import { registerGroups, wheelPosition, WHEEL_SNAP_MS, type RegisterSize } from "./registerModel";
import { serverTickSecond, subscribeTick, tickSecond } from "./tickStore";

type RegisterReport = Pick<PublicReport, "age_seconds" | "status">;

// The live age in seconds. Server and first client render both give the server age, so hydration matches.
export function useLiveAgeSeconds(report: RegisterReport): number {
  const second = useSyncExternalStore(subscribeTick, tickSecond, serverTickSecond);
  // When this age arrived, on the page's own monotonic timer (not the device date).
  const [arrivedMs] = useState(() => performance.now());
  const elapsedMs = second === 0 ? 0 : Math.max(0, second * 1000 - arrivedMs);
  return liveAgeSeconds(report, elapsedMs);
}

// A new age from the server remounts the register (key), so it restarts from that age, never the old one.
export function Register({ report, size = "row" }: { report: RegisterReport; size?: RegisterSize }) {
  return <RunningRegister key={report.age_seconds} report={report} size={size} />;
}

function RunningRegister({ report, size }: { report: RegisterReport; size: RegisterSize }) {
  const t = useT();
  const total = useLiveAgeSeconds(report);
  const open = report.status !== "fixed";
  const { days, hours, minutes } = splitDuration(total);
  // The ticking digits are hidden from screen readers; they get a calm sentence that changes once a minute.
  const spoken = t("clock.sr", { d: days, h: hours, m: minutes });

  return (
    <span className={`reg reg-${size}`} data-status={report.status} data-open={open}>
      <span className="reg-face" aria-hidden="true">
        <span className="reg-disc">
          <span className="reg-disc-turn" />
        </span>
        {registerGroups(size, total, open).map((group) => (
          <span key={group.unit} className={`reg-group${group.smUp ? " reg-sm-up" : ""}`}>
            <span className="reg-wheels">
              {[...group.text].map((char, index) => (
                // Keyed by place from the right, so a wheel keeps its own roll when a day digit is added.
                <Wheel key={group.text.length - index} value={Number(char)} />
              ))}
            </span>
            <span className="reg-unit">{t(`clock.${group.unit}`)}</span>
          </span>
        ))}
      </span>
      <span className="sr-only">{spoken}</span>
    </span>
  );
}

const CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

// One wheel window. position 10 is the spare 0 a 9 rolls into; a moment later it snaps back to 0 unseen.
function Wheel({ value }: { value: number }) {
  const [previous, setPrevious] = useState(value);
  const [position, setPosition] = useState(value);
  const [snap, setSnap] = useState(false);
  // Adjusting state while rendering, because the roll depends on the digit that was shown before.
  if (value !== previous) {
    setPrevious(value);
    setPosition(wheelPosition(previous, value));
    setSnap(false);
  }

  useEffect(() => {
    if (position !== 10) return;
    const id = setTimeout(() => {
      setSnap(true);
      setPosition(0);
    }, WHEEL_SNAP_MS);
    return () => clearTimeout(id);
  }, [position]);

  return (
    <span className="reg-digit">
      <span className="reg-strip" data-snap={snap ? "true" : undefined} style={{ "--d": position } as CSSProperties}>
        {CELLS.map((digit, index) => (
          <span key={index} className="reg-cell">
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}
