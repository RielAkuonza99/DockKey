import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * URL produksi diambil dari environment Vercel supaya canonical, Open Graph,
 * JSON-LD, robots, dan sitemap selalu menunjuk ke domain yang benar.
 * Bisa dioverride lewat environment SITE_URL di Vercel Project Settings.
 */
function resolveSiteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_BRANCH_URL) return `https://${process.env.VERCEL_BRANCH_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

function dockkeySeoUrl() {
  const siteUrl = resolveSiteUrl();
  return {
    name: "dockkey-seo-url",
    transformIndexHtml(html) {
      const apiBase = (process.env.VITE_API_BASE_URL ?? "https://dockkeybackend.vercel.app").replace(/\/$/, "");
      const release = readRelease();
      const apkUrl = `${siteUrl}/assets/source/dockkey.apk`;
      return html
        .replaceAll("__SITE_URL__", siteUrl)
        .replaceAll("__API_BASE_URL__", apiBase)
        .replaceAll("__API_ORIGIN__", apiBase)
        .replaceAll("__SITE_VERSION__", release.apkVersion)
        .replaceAll("__SITE_APK_FILE__", release.apkFile)
        .replaceAll("__SITE_APK_BYTES__", String(release.apkBytes))
        .replaceAll("__SITE_APK_URL__", apkUrl);
    }
  };
}

function readRelease() {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(rootDir, "release.json"), "utf8"));
  } catch {
    return { apkVersion: "2.5.0", apkFile: "DockKey.apk", apkBytes: 0 };
  }
}

export default defineConfig({
  plugins: [react(), dockkeySeoUrl()],
  build: {
    target: "es2020",
    sourcemap: false
  }
});
