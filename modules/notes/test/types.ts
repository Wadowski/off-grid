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

export type AccessMatrixLevel = "owner" | "member" | "view" | "edit" | "stranger";
export type AccessMatrixNoteKind = "personal" | "family";
export type AccessMatrixMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type AccessMatrixAttempt = { method: AccessMatrixMethod; url: string; payload?: object };
export type AccessMatrixRow = {
  level: AccessMatrixLevel;
  noteKind: AccessMatrixNoteKind;
  actorId: string;
};
export type AccessMatrixRoute = {
  name: string;
  trashed?: boolean;
  expected: Record<AccessMatrixLevel, number>;
  attempt: (noteId: string, actorId: string, expectedVersion: number) => AccessMatrixAttempt;
};
