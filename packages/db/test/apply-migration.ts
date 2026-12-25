// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { loadMigrations, PRISMA_MIGRATIONS_DIRECTORY } from "../src/index.js";
import type { TestDatabase } from "./types.js";

export const applyMigration = async (db: TestDatabase, migrationName: string): Promise<void> => {
  const migrations = await loadMigrations(PRISMA_MIGRATIONS_DIRECTORY);
  const migration = migrations.find((candidate) => candidate.name === migrationName);
  await db.migrator.query(migration?.sql ?? "");
};
