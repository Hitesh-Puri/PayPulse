import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vitePluginSingleSpa from "vite-plugin-single-spa";

// Root-config: orchestrates MFEs via single-spa + a SystemJS import map.
// The plugin injects SystemJS and the import map (importMap.*.json) into index.html.
export default defineConfig({
  plugins: [
    react(),
    vitePluginSingleSpa({
      type: "root",
      importMaps: {
        // Native import maps (browser + Vite). Do NOT use systemjs-importmap unless SystemJS is loaded.
        type: "importmap",
        dev: "src/importMap.dev.json",
        build: "src/importMap.json",
      },
    }),
  ],
  server: {
    port: 9000,
    strictPort: true,
  },
});
