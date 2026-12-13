/**
 * DockKey 3.0 plan catalogue.
 *
 * The rows are upserted on first use so a fresh database (or an older one that
 * only had `free`/`pro`) always exposes the current tiers. This keeps the
 * backend safe to deploy before running a manual SQL migration, and it is
 * idempotent: existing prices/limits are updated to the canonical values.
 */
import { eq } from "drizzle-orm";
import { plans, type Database } from "@dockkey/db";

export type PlanSeed = {
  id: string;
  code: string;
  name: string;
  priceIdr: number;
  interval: "week" | "month";
  toolLimits: Record<string, number>;
  features: string[];
  active: boolean;
};

export const PLAN_CATALOGUE: PlanSeed[] = [
  {
    id: "plan_free",
    code: "free",
    name: "Free",
    priceIdr: 0,
    interval: "month",
    toolLimits: { activation: 3, media: 3, removebg: 2, vectorize: 1, document: 1, preset: 1 },
    features: ["Akses semua tool dasar", "Kuota harian terbatas", "Riwayat lokal di perangkat"],
    active: true
  },
  {
    id: "plan_premium",
    code: "premium",
    name: "Premium",
    priceIdr: 5000,
    interval: "week",
    toolLimits: { activation: 20, media: 20, removebg: 15, vectorize: 5, document: 10, preset: 10 },
    features: ["Kuota harian lebih besar", "Semua tool downloader", "Hapus latar, vektor, kompres dokumen, preset AM", "Dukungan prioritas"],
    active: true
  },
  {
    id: "plan_sultan",
    code: "sultan",
    name: "Member Sultan",
    priceIdr: 35000,
    interval: "month",
    toolLimits: { activation: 100, media: 100, removebg: 60, vectorize: 20, document: 50, preset: 50 },
    features: ["Kuota harian tinggi", "Semua tool aktif", "Kompres dokumen lebih banyak", "Dukungan prioritas"],
    active: true
  },
  {
    id: "plan_sultan_donor",
    code: "sultan_donor",
    name: "Donatur Sultan",
    priceIdr: 50000,
    interval: "month",
    toolLimits: { activation: -1, media: -1, removebg: -1, vectorize: -1, document: -1, preset: -1 },
    features: ["Tanpa batas harian", "Semua tool aktif", "Akses API web (segera)", "Dukungan proyek DockKey"],
    active: true
  }
];

let ensured = false;

/** Upserts the catalogue once per process; safe to call on every request. */
export async function ensurePlanCatalogue(db: Database): Promise<void> {
  if (ensured) return;
  for (const plan of PLAN_CATALOGUE) {
    await db
      .insert(plans)
      .values({
        id: plan.id,
        code: plan.code,
        name: plan.name,
        priceIdr: plan.priceIdr,
        interval: plan.interval,
        toolLimits: plan.toolLimits,
        features: plan.features,
        active: plan.active
      })
      .onConflictDoUpdate({
        target: plans.code,
        set: {
          name: plan.name,
          priceIdr: plan.priceIdr,
          interval: plan.interval,
          toolLimits: plan.toolLimits,
          features: plan.features,
          active: plan.active
        }
      });
  }
  await db.update(plans).set({ active: false }).where(eq(plans.code, "pro"));
  ensured = true;
}

/** For tests and local hot-reload. */
export function resetPlanCatalogueCache() {
  ensured = false;
}
