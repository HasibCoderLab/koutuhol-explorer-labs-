import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // These client-only scene modules drive three.js imperatively inside
    // useFrame / useTexture callbacks: they mutate uniforms, instance
    // matrices, camera position and shared scene objects every frame. That is
    // the intended R3F pattern and is not compiled by React Compiler, so the
    // compiler's immutability/refs rules are switched off for this folder.
    files: [
      "src/components/space/asteroids.tsx",
      "src/components/space/comets.tsx",
      "src/components/space/cosmic-particles.tsx",
      "src/components/space/solar-system.tsx",
      "src/components/space/sun.tsx",
    ],
    rules: {
      "react-hooks/immutability": "off",
      "react-hooks/refs": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
