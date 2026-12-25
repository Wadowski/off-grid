// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Client, Pool } from "pg";

export interface FoodTestDatabase {
  readonly admin: Client;
  readonly pool: Pool;
  readonly db: ModuleDatabase;
  reset(): Promise<void>;
  stop(): Promise<void>;
}

export interface FamilyMemberSeed {
  readonly familyId: string;
  readonly userId: string;
  readonly displayName: string;
  readonly isAdmin?: boolean;
}
