import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative paths, so the built app also works from a subfolder such as GitHub Pages.
  base: "./",
});