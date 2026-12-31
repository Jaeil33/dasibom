/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
// GitHub Pages는 https://jaeil33.github.io/dasibom/ 하위에 서비스되므로
// 프로덕션 빌드에서만 base를 '/dasibom/'로 둔다. 로컬 dev는 '/'.
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/dasibom/" : "/",
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    css: true,
  },
}));
