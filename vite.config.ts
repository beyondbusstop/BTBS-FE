import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Dev only: set API_PROXY_TARGET (e.g. https://btbs-backend-vvsv.onrender.com)
// and VITE_API_BASE_URL=/api to send API and Socket.IO calls through the Vite
// server, so a deployed backend works locally without allowing localhost in CORS.
const apiProxyTarget = process.env.API_PROXY_TARGET;

export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: apiProxyTarget
    ? {
        proxy: {
          "/api": { target: apiProxyTarget, changeOrigin: true },
          "/socket.io": { target: apiProxyTarget, changeOrigin: true, ws: true },
        },
      }
    : undefined,

  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("react-dom") || id.includes("react/")) return "vendor-react";
          if (id.includes("react-router"))  return "vendor-router";
          if (id.includes("@tanstack"))     return "vendor-query";
          if (id.includes("react-hook-form") || id.includes("zod") || id.includes("@hookform")) return "vendor-form";
          if (id.includes("axios"))         return "vendor-axios";
          return "vendor";
        },
      },
    },
  },
});
