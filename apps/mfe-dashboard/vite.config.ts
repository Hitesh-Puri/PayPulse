import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import vitePluginSingleSpa from "vite-plugin-single-spa";

// Micro-frontend ("mife"): builds a SystemJS module exposing single-spa
// lifecycles. The shared singletons are NOT bundled - they arrive via props.
export default defineConfig({
  plugins: [
    react(),
    vitePluginSingleSpa({
      type: "mife",
      serverPort: 9001,
      spaEntryPoints: "src/spa.tsx",
    }),
  ],
  server: {
    port: 9001,
    strictPort: true,
    cors: true,
  },
});
