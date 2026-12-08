// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Client, Pool } from "pg";

export interface RelationsTestDatabase {
  readonly admin: Client;
  readonly pool: Pool;
  readonly db: ModuleDatabase;
  reset(): Promise<void>;
  stop(): Promise<void>;
}

export interface Actor {
  readonly userId: string;
  readonly familyId?: string;
}

export interface LinkListItem {
  readonly id: string;
  readonly title: string;
  readonly end?: { readonly type: string; readonly id: string; readonly title: string };
}
