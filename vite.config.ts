import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages のプロジェクトサイト（https://jobjohn.github.io/jobjohn-portfolio.github.io/）で配信するため、
// base をリポジトリ名に合わせる。
export default defineConfig({
  base: "/jobjohn-portfolio.github.io/",
  plugins: [react()],
  // three.js + postprocessing のチャンク（遅延読み込み）は約 1MB になるため上限を上げる
  build: { chunkSizeWarningLimit: 1200 },
});
