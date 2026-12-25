// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Prisma, PrismaClient } from "../../../node_modules/.prisma/offgrid-db/client.js";
import type { DATABASE_SCHEMAS, OWNERSHIP_SCOPES } from "./constants.js";

export type DatabaseSchema = (typeof DATABASE_SCHEMAS)[number];

export type OwnershipScope = (typeof OWNERSHIP_SCOPES)[number];

export type ModuleDatabase = PrismaClient;

export type ModuleTransaction = Prisma.TransactionClient;

export interface ActorContext {
  readonly userId: string;
  readonly familyId: string | null;
}

export interface SettingExecutor {
  $executeRawUnsafe(query: string, ...values: unknown[]): PromiseLike<unknown>;
}

export interface DatabaseTarget {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
}

export interface Migration {
  name: string;
  sql: string;
  checksum: string;
}

export interface TableRow {
  schema: string;
  table: string;
  comment: string | null;
  rls: boolean;
  has_family: boolean;
  has_user: boolean;
}
