// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { BackgroundWorker } from "@offgrid/background-worker";
import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import type { EventBus } from "@offgrid/event-bus";
import type { FastifyRequest } from "fastify";
import type {
  createNoteRequestSchema,
  noteAccessSchema,
  noteListQuerySchema,
  noteTrashListQuerySchema,
  toggleNoteTodoRequestSchema,
  updateNoteRequestSchema,
} from "@offgrid/contracts";
import type { z } from "zod";

export interface NotesModuleOptions {
  readonly trashRetentionDays: number;
}

export interface NotesWorkerContext {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
}

export type NotesWorker = BackgroundWorker;

export interface NotesTrashPurgeWorkerOptions {
  readonly db: ModuleDatabase;
  readonly logger: Logger;
  readonly now: () => Date;
  readonly retentionDays: number;
  readonly intervalMs: number;
  readonly firstRunDelayMs: number;
}

export type ExpiredNotePurgeOutcome = "purged" | "skipped" | "failed";

export interface NotesTrashPurgeCounts {
  readonly purgedCount: number;
  readonly skippedCount: number;
  readonly failedCount: number;
}

export interface NotesSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export interface UserDirectoryChange {
  readonly userId: string;
  readonly displayName: string;
  readonly sourceVersion: number;
}

export interface NotesActor {
  readonly userId: string;
  readonly familyId: string | null;
}

export type NoteAccess = z.infer<typeof noteAccessSchema>;

export interface NoteOwner {
  readonly ownerUserId: string | null;
  readonly ownerFamilyId: string | null;
}

export interface ChecklistItem {
  readonly lineIndex: number;
  readonly checked: boolean;
}

export interface TodoCounts {
  readonly openTodoCount: number;
  readonly totalTodoCount: number;
}

export interface NoteRecord extends NoteOwner, TodoCounts {
  readonly id: string;
  readonly folderId: string | null;
  readonly title: string;
  readonly content: string;
  readonly color: string | null;
  readonly pinned: boolean;
  readonly archived: boolean;
  readonly deletedAt: Date | null;
  readonly version: number;
  readonly tags: readonly string[];
  readonly access: NoteAccess;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface NoteListItemRecord extends Omit<NoteRecord, "content"> {
  readonly excerpt: string;
  readonly shared: boolean;
}

export type NotesOutcome<Value> =
  { readonly outcome: "found"; readonly value: Value } | { readonly outcome: "not-found" };

export type CreateNoteInput = z.infer<typeof createNoteRequestSchema>;

export type UpdateNoteInput = z.infer<typeof updateNoteRequestSchema>;

export type ToggleNoteTodoInput = z.infer<typeof toggleNoteTodoRequestSchema>;

export type NoteListQuery = z.infer<typeof noteListQuerySchema>;

export type NoteListFilter = Omit<NoteListQuery, "cursor" | "limit">;

export type NoteSortKey = NoteListQuery["sort"];

export type NoteSortDirection = NoteListQuery["direction"];

export interface NoteRow extends TodoCounts {
  readonly noteId: string;
  readonly userId: string | null;
  readonly familyId: string | null;
  readonly folderId: string | null;
  readonly title: string;
  readonly content: string;
  readonly color: string | null;
  readonly pinned: boolean;
  readonly archived: boolean;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
}

export interface NewNoteInput extends NoteOwner, TodoCounts {
  readonly noteId: string;
  readonly folderId: string | null;
  readonly title: string;
  readonly content: string;
  readonly color: string | null;
}

export type NoteChanges = Omit<UpdateNoteInput, "expectedVersion"> & Partial<TodoCounts>;

export type NoteWriteOutcome<Value> = NotesOutcome<Value> | { readonly outcome: "forbidden" };

export interface NoteListCursor {
  readonly pinned: boolean;
  readonly sortValue: string;
  readonly noteId: string;
  readonly sort: NoteSortKey;
  readonly direction: NoteSortDirection;
}

export interface NoteListPage {
  readonly items: readonly NoteListItemRecord[];
  readonly nextCursor: string | null;
  readonly total: number;
}

export type NoteListOutcome =
  | { readonly outcome: "found"; readonly value: NoteListPage }
  | { readonly outcome: "no-family" }
  | { readonly outcome: "invalid-cursor" };

export type NoteTrashListQuery = z.infer<typeof noteTrashListQuerySchema>;

export interface NoteTrashCursor {
  readonly deletedAt: string;
  readonly noteId: string;
}

export type NoteTrashListOutcome =
  | { readonly outcome: "found"; readonly value: NoteListPage }
  | { readonly outcome: "invalid-cursor" };

export interface NoteTagRow {
  readonly noteId: string;
  readonly tag: string;
}

export interface NoteShareRow {
  readonly noteId: string;
  readonly sharedWithUserId: string;
  readonly accessType: string;
}

export interface NotesRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: (request: FastifyRequest) => string | null;
  readonly currentFamilyId: (request: FastifyRequest) => string | null;
}

export type NoteFlag = "pinned" | "archived";

export type NotePurgeOutcome =
  | { readonly outcome: "purged" }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "not-trashed" };
