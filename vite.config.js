import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base 用相對路徑，部署在 https://帳號.github.io/repo名稱/ 底下也能正常運作
export default defineConfig({
  plugins: [react()],
  base: "./",
});
