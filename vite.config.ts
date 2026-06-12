import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: [
      "dist",
      "dev-dist",
      "src-tauri/target",
      "src-tauri/gen",
      "src/data/**",
      "src/data-v2/**",
      "public/audio/**",
      "public/audio-timings/**",
      "public/nkjv/**",
    ],
  },
  lint: {
    ignorePatterns: [
      "dist",
      "dev-dist",
      "src-tauri/target",
      "src-tauri/gen",
      "src/data/**",
      "src/data-v2/**",
      "public/audio/**",
      "public/audio-timings/**",
      "public/nkjv/**",
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["chi-rho.svg", "chi-rho.png", "cover.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Orthodox Bible",
        short_name: "Orthodox Bible",
        description: "Orthodox Study Bible with audio narration and reading features",
        theme_color: "#000000",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait-primary",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        globDirectory: "dist",
        additionalManifestEntries: [],
        runtimeCaching: [
          {
            urlPattern: /^.*\.(mdx)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "scripture-cache",
              expiration: {
                maxEntries: 2000,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^.*\.(mp3|wav|ogg)$/i,
            handler: "NetworkOnly",
          },
          {
            urlPattern: /\/audio-timings\/.*\.json$/,
            handler: "CacheFirst",
            options: {
              cacheName: "audio-timings-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: /^.*\.(png|jpg|jpeg|svg|gif|webp)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "image-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        type: "module",
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
