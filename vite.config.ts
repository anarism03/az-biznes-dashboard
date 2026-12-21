import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        // Pages are split with React.lazy; the chart library gets its own long-cached chunk.
        codeSplitting: {
          groups: [{ name: "charts", test: /node_modules[\\/](recharts|d3-|victory-vendor)/ }],
        },
      },
    },
    chunkSizeWarningLimit: 700,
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
