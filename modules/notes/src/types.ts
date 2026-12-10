// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { BackgroundWorker } from "@offgrid/background-worker";
import type { ModuleDatabase } from "@offgrid/db";
import type { Logger } from "@offgrid/observability";
import type { EventBus } from "@offgrid/event-bus";
import type { FastifyRequest } from "fastify";
import type {
  createNoteFolderRequestSchema,
  createNoteShareRequestSchema,
  createNoteRequestSchema,
  moveNoteFolderRequestSchema,
  moveNoteRequestSchema,
  noteAccessSchema,
  noteShareAccessSchema,
  noteShareRemovedPayloadSchema,
  noteFolderListQuerySchema,
  noteListQuerySchema,
  noteTagListQuerySchema,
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

export interface NotesActor {
  readonly userId: string;
  readonly familyId: string | null;
}

export type NoteAccess = z.infer<typeof noteAccessSchema>;

export type NoteShareAccess = z.infer<typeof noteShareAccessSchema>;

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
  readonly todo: boolean;
  readonly todoDueOn: string | null;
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

// The sort keys that name a column of the note. The to-do order (due) has its own cursor.
export type NoteColumnSortKey = Exclude<NoteSortKey, "due">;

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
  readonly todo: boolean;
  readonly todoDueOn: Date | null;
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
  readonly pinned?: boolean;
  readonly archived?: boolean;
  readonly todo?: boolean;
  readonly todoDueOn?: string | null;
}

export type NoteChanges = Omit<UpdateNoteInput, "expectedVersion"> & Partial<TodoCounts>;

export type NoteWriteOutcome<Value> = NotesOutcome<Value> | { readonly outcome: "forbidden" };

// The cursor of a list sorted by a column of the note.
export interface NoteColumnListCursor {
  readonly pinned: boolean;
  readonly sortValue: string;
  readonly noteId: string;
  readonly sort: NoteColumnSortKey;
  readonly direction: NoteSortDirection;
}

// The cursor of the to-do order (sort=due): the end date (null when there is none), then
// the last update and the note id, which break ties (ADR 0062 section 3).
export interface NoteDueListCursor {
  readonly sort: "due";
  readonly direction: NoteSortDirection;
  readonly dueOn: string | null;
  readonly updatedAt: string;
  readonly noteId: string;
}

export type NoteListCursor = NoteColumnListCursor | NoteDueListCursor;

export interface NoteSearchCursor {
  readonly kind: "search";
  readonly offset: number;
  readonly queryDigest: string;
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

export type NoteTagListQuery = z.infer<typeof noteTagListQuerySchema>;

export interface NoteTagCount {
  readonly tag: string;
  readonly count: number;
}

export type NoteTagListOutcome =
  | { readonly outcome: "found"; readonly value: readonly NoteTagCount[] }
  | { readonly outcome: "no-family" }
  | { readonly outcome: "folder-not-found" };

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

export interface NoteFolderRow {
  readonly folderId: string;
  readonly parentId: string | null;
  readonly userId: string | null;
  readonly familyId: string | null;
  readonly name: string;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
}

export interface NoteFolderRecord extends NoteOwner {
  readonly id: string;
  readonly parentId: string | null;
  readonly name: string;
  readonly noteCount: number;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;
}

export interface NewNoteFolderInput extends NoteOwner {
  readonly folderId: string;
  readonly parentId: string | null;
  readonly name: string;
}

export interface NoteFolderChanges {
  readonly name?: string;
  readonly parentId?: string | null;
  readonly deletedAt?: Date | null;
}

export type NoteFolderFailure = {
  readonly outcome:
    "forbidden" | "no-family" | "name-taken" | "too-deep" | "invalid-move" | "not-trashed";
};

export type NoteFolderOutcome<Value> = NotesOutcome<Value> | NoteFolderFailure;

export type NoteFolderListOutcome =
  | { readonly outcome: "found"; readonly value: readonly NoteFolderRecord[] }
  | { readonly outcome: "no-family" };

export interface NoteMoveValue {
  readonly note: NoteRecord;
  readonly crossOwnerNotice: boolean;
}

export interface NoteFolderMoveValue {
  readonly folder: NoteFolderRecord;
  readonly crossOwnerNotice: boolean;
}

export type CreateNoteFolderInput = z.infer<typeof createNoteFolderRequestSchema>;

export type NoteFolderListQuery = z.infer<typeof noteFolderListQuerySchema>;

export type MoveNoteInput = z.infer<typeof moveNoteRequestSchema>;

export type MoveNoteFolderInput = z.infer<typeof moveNoteFolderRequestSchema>;

export type CopyableNote = Pick<
  NoteRecord,
  "title" | "content" | "color" | "pinned" | "archived" | "todo" | "todoDueOn"
>;

export type NoteFolderFailureOutcome = Exclude<
  NoteFolderOutcome<unknown>,
  { readonly outcome: "found" }
>;
export type NotePurgeOutcome =
  | { readonly outcome: "purged" }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "not-trashed" };

export interface FamilyMemberRoleChange {
  readonly familyId: string;
  readonly userId: string;
  readonly isAdmin: boolean;
  readonly sourceVersion: number | null;
}

export interface ShareManagementCase {
  readonly owner: NoteOwner;
  readonly actorUserId: string;
  readonly sharedByUserId: string;
  readonly sharedWithUserId: string;
  readonly isFamilyAdmin: boolean;
  readonly removal: boolean;
}

export interface SharedNoteEntry {
  readonly sharedByUserId: string;
  readonly sharedByDisplayName: string;
  readonly noteId: string;
  readonly title: string;
  readonly excerpt: string;
  readonly color: string | null;
  readonly accessType: NoteShareAccess;
  readonly updatedAt: Date;
}

export interface SharedNoteSummary {
  readonly id: string;
  readonly title: string;
  readonly excerpt: string;
  readonly color: string | null;
  readonly accessType: NoteShareAccess;
  readonly updatedAt: Date;
}

export interface SharedNotesGroup {
  readonly sharedByUserId: string;
  readonly sharedByDisplayName: string;
  readonly notes: readonly SharedNoteSummary[];
}

export interface NoteShareFullRow {
  readonly noteId: string;
  readonly sharedWithUserId: string;
  readonly accessType: string;
  readonly sharedByUserId: string;
  readonly familyId: string | null;
  readonly userId: string | null;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface NoteShareRecord extends NoteOwner {
  readonly noteId: string;
  readonly sharedWithUserId: string;
  readonly sharedWithDisplayName: string;
  readonly accessType: NoteShareAccess;
  readonly sharedByUserId: string;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface NewNoteShareInput extends NoteOwner {
  readonly noteId: string;
  readonly sharedWithUserId: string;
  readonly accessType: NoteShareAccess;
  readonly sharedByUserId: string;
}

export interface DirectoryEntry {
  readonly userId: string;
  readonly displayName: string;
}

export interface ShareTargetCursor {
  readonly displayName: string;
  readonly userId: string;
}

export interface ShareTargetPage {
  readonly users: readonly DirectoryEntry[];
  readonly nextCursor: string | null;
}

export type ShareTargetPageOutcome =
  | { readonly outcome: "found"; readonly value: ShareTargetPage }
  | { readonly outcome: "invalid-cursor" };

export type ShareNoteInput = z.infer<typeof createNoteShareRequestSchema>;

export type ShareNoteOutcome =
  | { readonly outcome: "created"; readonly value: NoteShareRecord }
  | { readonly outcome: "unchanged"; readonly value: NoteShareRecord }
  | { readonly outcome: "changed"; readonly value: NoteShareRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" }
  | { readonly outcome: "target-refused" };

export type NoteShareChangeOutcome =
  | { readonly outcome: "found"; readonly value: NoteShareRecord }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export type NoteShareRemovalOutcome =
  | { readonly outcome: "removed" }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };

export type NoteShareRemovalReason = z.infer<typeof noteShareRemovedPayloadSchema>["reason"];

export interface NoteShareRemoval extends NoteOwner {
  readonly noteId: string;
  readonly sharedWithUserId: string;
  readonly removedByUserId: string | null;
  readonly reason: NoteShareRemovalReason;
  readonly sourceVersion: number;
}

export type ManageableShareOutcome =
  | { readonly outcome: "found"; readonly note: NoteRecord; readonly share: NoteShareFullRow }
  | { readonly outcome: "not-found" }
  | { readonly outcome: "forbidden" };
export interface MentionCandidate {
  readonly userId: string;
  readonly displayName: string;
}
