import { rmSync } from "node:fs";
import { resolve } from "node:path";

import { FEATURE_NAMES, FeatureFlags } from "@/config/featureFlags.js";
import DbSingleton from "@/db/index.js";
import { applyMigrations } from "@/db/migrate.js";
import getServer from "@/getServer.js";

export function allFeaturesEnabled(): FeatureFlags {
  return Object.fromEntries(FEATURE_NAMES.map((name) => [name, true]));
}

export function bootstrap(features: FeatureFlags = allFeaturesEnabled()) {
  process.env.PHOTOS = resolve(import.meta.dirname, "../../../data/photos-e2e");
  rmSync(process.env.PHOTOS, { recursive: true, force: true });
  applyMigrations(DbSingleton.client);
  return getServer(features);
}

export function truncate() {
  if (process.env.PHOTOS)
    rmSync(process.env.PHOTOS, { recursive: true, force: true });
  DbSingleton.base?.exec(`
    DELETE FROM supply_consumptions;
    DELETE FROM material_usages;
    DELETE FROM product_items;
    DELETE FROM template_materials;
    DELETE FROM product_templates;
    DELETE FROM supplies;
    DELETE FROM material_variants;
    DELETE FROM materials;
    DELETE FROM material_types;
    DELETE FROM suppliers;
    DELETE FROM settings;
    DELETE FROM sqlite_sequence;
  `);
}
