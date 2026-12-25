// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { loadMigrations, PRISMA_MIGRATIONS_DIRECTORY } from "../src/index.js";
import type { TestDatabase } from "./types.js";

export const applyMigrationsBefore = async (
  db: TestDatabase,
  migrationName: string,
): Promise<void> => {
  await db.migrator.query(
    "CREATE TABLE IF NOT EXISTS public._prisma_migrations (migration_name varchar(255) PRIMARY KEY, checksum varchar(64) NOT NULL, finished_at timestamptz, started_at timestamptz NOT NULL DEFAULT now())",
  );
  const migrations = await loadMigrations(PRISMA_MIGRATIONS_DIRECTORY);
  for (const migration of migrations) {
    if (migration.name === migrationName) {
      return;
    }
    await db.migrator.query(migration.sql);
  }
};
