"use client";
// FEATURE: public-board | OWNER: Nizon | STATUS: built
// The small map other screens use (report detail, staff report). One pin shows as a register pin;
// several show as the city map. The full-screen map lives in map/MapApp.tsx.
import { ClockMap } from "./map/ClockMap";
import type { MapPin } from "./map/mapTypes";

export type { MapPin } from "./map/mapTypes";

export function ReportMap({ pins, height = "h-[26rem]" }: { pins: MapPin[]; height?: string }) {
  return <ClockMap key={pins.length === 1 ? "single" : "city"} pins={pins} mode={pins.length === 1 ? "single" : "city"} className={`w-full ${height} overflow-hidden rounded-field border border-line bg-tint`} />;
}
