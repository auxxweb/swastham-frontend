import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// BASE_PATH: "/" on its own domain (default), "/swastham-frontend/" for a GitHub Pages project site.
const base = `/${(process.env.BASE_PATH || "/").replace(/^\/+|\/+$/g, "")}/`.replace(/^\/\/$/, "/");

export default defineConfig({
  base,
  plugins: [react()],
  // Preferred ports; if one is taken (e.g. by another app), Vite moves to the
  // next free port instead of failing.
  server: { port: 5173, strictPort: false },
  preview: { port: 4173, strictPort: false },
  build: {
    target: "es2020",
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
  },
  ssr: {
    // Bundle these so the prerender step runs without extra resolution.
    noExternal: ["react-router", "react-router-dom"],
  },
});
