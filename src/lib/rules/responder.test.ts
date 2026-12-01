import { expect, it } from "vitest";
import { defaultResponder } from "./responder";

it.each([
  ["electrical", "electric_utility"],
  ["water", "water_utility"],
  ["pothole", "barangay"],
  ["streetlight", "barangay"],
  ["drainage", "barangay"],
  ["garbage", "barangay"],
  ["other", "barangay"],
] as const)("%s goes to %s", (category, responder) => {
  expect(defaultResponder(category)).toBe(responder);
});
