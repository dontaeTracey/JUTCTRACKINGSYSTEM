import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves the site from /<repository-name>/, so the Pages
  // workflow sets VITE_BASE. Local and Vercel builds keep the root path.
  base: process.env.VITE_BASE || "/",
  build: {
    rollupOptions: {
      input: {
        home: "index.html",
        admin: "admin.html",
        driver: "driver.html"
      }
    }
  }
});
