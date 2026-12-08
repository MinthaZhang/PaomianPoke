import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages 部署在 /PaomianPoke/ 子路径下：
//   pnpm build            -> base "/"（本地预览 / 任意静态服务器）
//   vite build --mode ghpages -> base "/PaomianPoke/"
export default defineConfig(({ mode }) => ({
  base: mode === "ghpages" ? "/PaomianPoke/" : "/",
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    watch: {
      ignored: ["**/.tmp/**", "**/.*.tmpdir/**", "**/*.tmpdir/**", "**/*.tmp", "**/node_modules/**", "**/dist/**"],
    },
  },
  build: {
    target: "es2020",
    cssCodeSplit: false,
  },
}));
