import { defineConfig } from "drizzle-kit";

/**
 * Migrasi hanya dijalankan ketika DATABASE_URL tersedia (Neon). Neon bersifat
 * opsional: DockKey tetap berfungsi tanpa database.
 */
export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? ""
  }
});
