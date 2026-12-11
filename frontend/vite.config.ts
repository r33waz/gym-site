import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom"],
  },

  server: {
    open: true,
    host: "0.0.0.0",
    port: 5173,
  },

  esbuild: {
    // Remove console and debugger only in production
    drop: mode === "production" ? ["console", "debugger"] : [],
  },
}));
