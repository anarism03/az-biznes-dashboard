import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          atlas: ["./src/data/map.json"],
          charts: ["recharts"],
          react: ["react", "react-dom"],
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
