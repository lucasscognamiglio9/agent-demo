import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Taking props out with a rest (`{ tint, ...rest }`) is how they are left out on purpose.
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { ignoreRestSiblings: true },
      ],
    },
  },
  {
    // Rive's state machine inputs are set by assigning to them: https://rive.app/docs/runtimes/state-machines
    files: ["components/ai-elements/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  // Liquid Glass UI is copied in as-is and must not be edited: https://liquidglass.onemorethink.dev/docs/installation
  globalIgnores([
    "components/liquid-glass/**",
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
])
