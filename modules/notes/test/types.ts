// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { Client, Pool } from "pg";

export interface NotesTestDatabase {
  readonly admin: Client;
  readonly pool: Pool;
  readonly db: ModuleDatabase;
  reset(): Promise<void>;
  stop(): Promise<void>;
}

export interface FamilyMembershipRow {
  readonly source_version: number;
  readonly is_member: boolean;
}

export interface FamilyMemberRoleRow {
  readonly source_version: number;
  readonly is_admin: boolean;
}

export interface OutboxEventRow {
  readonly id: string;
  readonly type: string;
  readonly source_version: number;
  readonly payload: Record<string, unknown>;
}
