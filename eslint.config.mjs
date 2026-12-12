import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  // .claude/ holds vendored agent skills (minified third-party scripts), not Takda code.
  // video/ holds offline capture tooling and gitignored copies of minified libraries, not app code.
  globalIgnores([".next/**", "next-env.d.ts", ".claude/**", "video/**"]),
]);
