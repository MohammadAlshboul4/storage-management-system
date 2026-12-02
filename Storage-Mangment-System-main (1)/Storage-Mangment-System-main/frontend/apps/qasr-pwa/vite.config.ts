import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { brandConfig } from "./src/brand/brand-config";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["pwa-icon.svg"],
      manifest: {
        name: brandConfig.appNameAr,
        short_name: brandConfig.shortNameAr,
        description: brandConfig.descriptionAr,
        lang: "ar",
        dir: "rtl",
        start_url: "/",
        display: "standalone",
        background_color: brandConfig.backgroundColor,
        theme_color: brandConfig.themeColor,
        icons: [
          {
            src: "pwa-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,woff2}"],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
