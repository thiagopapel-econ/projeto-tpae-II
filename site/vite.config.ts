import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages: o site é servido em https://<usuário>.github.io/projeto-tpae-II/
export default defineConfig({
  base: "/projeto-tpae-II/",
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 900 },
  test: { environment: "node" },
});
