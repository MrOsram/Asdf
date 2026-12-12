import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  {
    // This experience uses imperative refs for animation/game-loop counters and
    // browser-only session hydration. Those patterns are intentional and the
    // React compiler's purity rules currently flag their event/effect callbacks.
    files: ["src/experience/**/*.tsx", "src/app/home/page.tsx"],
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/purity": "off",
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  { rules: { "@next/next/no-page-custom-font": "off" } },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
