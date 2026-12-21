import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Pages are split with React.lazy; only the chart library gets its own long-cached chunk.
        manualChunks: {
          charts: ["recharts"],
        },
      },
    },
  },
  server: {
    proxy: {
      "/api/": "http://127.0.0.1:8010",
      "/rates/": {
        target: "https://www.cbar.az",
        changeOrigin: true,
        rewrite: (path) => path.replace("/rates/", "/currencies/"),
      },
    },
  },
});
