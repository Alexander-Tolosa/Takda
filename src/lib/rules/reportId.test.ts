import { expect, it } from "vitest";
import { reportIdFrom } from "./reportId";

const id = "18f64e5b-8817-4a96-a841-059dfb0edc5e";

it.each([id, `  ${id.toUpperCase()} `, `https://takda.example/reports/${id}`, `https://takda.example/reports/${id}?checked=1#photos`])("finds the id in %s", (text) => {
  expect(reportIdFrom(text)).toBe(id);
});

it.each(["", "pothole", "18f64e5b", "https://takda.example/reports/"])("finds none in %j", (text) => {
  expect(reportIdFrom(text)).toBeNull();
});
