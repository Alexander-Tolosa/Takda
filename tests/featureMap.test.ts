import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Keeps docs/FEATURES.md honest: a moved or renamed file fails here until the map is updated.
const root = process.cwd();
const map = readFileSync(join(root, "docs", "FEATURES.md"), "utf8");
const linked = [...map.matchAll(/\]\(\.\.\/([^)]+)\)/g)].map((match) => decodeURI(match[1]));
const sections = [...map.matchAll(/^## .*`([a-z-]+)`\s*$/gm)].map((match) => match[1]);

const tagged = ["src", "supabase"].flatMap((folder) =>
  readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(ts|tsx|sql)$/.test(file))
    .map((file) => {
      const path = `${folder}/${file.replaceAll("\\", "/")}`;
      const tag = readFileSync(join(root, path), "utf8").match(/FEATURE: ([a-z-]+)/);
      return { path, feature: tag?.[1] };
    })
    .filter((file) => file.feature !== undefined),
);

describe("feature map", () => {
  it("links only to files that exist", () => {
    expect(linked.length).toBeGreaterThan(0);
    expect(linked.filter((path) => !existsSync(join(root, path)))).toEqual([]);
  });

  it("lists every file tagged with a feature", () => {
    expect(tagged.length).toBeGreaterThan(0);
    expect(tagged.filter((file) => !linked.includes(file.path)).map((file) => file.path)).toEqual([]);
  });

  it("has a section for every feature tag", () => {
    expect(tagged.filter((file) => !sections.includes(file.feature!)).map((file) => file.path)).toEqual([]);
  });
});
