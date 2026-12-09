// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  noteFolderSchema,
  noteListItemSchema,
  noteListSortSchema,
  noteTagCountListSchema,
} from "@offgrid/contracts";
import type { AsyncStatus } from "../async-resource/types.js";
import type { webNotesClient } from "../api/web-api-client.js";
import type { CreateFolderStatus, FilesErrorTextId } from "../files/types.js";
import type { FamilySummary } from "../types.js";

export type NoteFolder = ReturnType<typeof noteFolderSchema.parse>;

export type NoteTagCount = ReturnType<typeof noteTagCountListSchema.parse>["tags"][number];

export type NoteOwner = string;

export type NoteOwnerScope = {
  readonly scope: "personal" | "family";
  readonly familyId?: string;
};

export type NotesSmartView = "all" | "pinned" | "archived" | "trash";

export type NoteSelection = {
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly noteId: string | null;
  readonly tags: readonly string[];
};

export type OwnerCounts = {
  readonly all: number;
  readonly pinned: number;
  readonly archived: number;
};

export type OwnerCollections = {
  readonly status: AsyncStatus;
  readonly folders: readonly NoteFolder[];
  readonly counts: OwnerCounts;
  readonly trashCount: number;
};

export type OwnerTags = {
  readonly status: AsyncStatus;
  readonly tags: readonly NoteTagCount[];
};

export type CollectionsRail = {
  readonly owners: Readonly<Record<string, OwnerCollections>>;
  readonly tags: OwnerTags;
  readonly refreshOwner: (owner: NoteOwner) => Promise<void>;
  readonly refreshTags: (owner: NoteOwner) => Promise<void>;
};

export type NotesPathInput = Partial<Omit<NoteSelection, "tags">> & {
  readonly owner: string;
  readonly tags?: readonly string[];
};

export type NotesRouteParams = {
  readonly owner?: string;
  readonly folder?: string;
  readonly noteId?: string;
};

export type CreateNoteFolderState = {
  readonly status: CreateFolderStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly create: (name: string) => Promise<boolean>;
};

export type NoteCountFilters = {
  readonly pinned?: "true";
  readonly archived?: "true";
};

export type NoteListOptions = Parameters<typeof webNotesClient.listNotes>[0];

export type NoteListItem = ReturnType<typeof noteListItemSchema.parse>;

export type NotesListSortValue = ReturnType<typeof noteListSortSchema.parse>;

export type NotesListRequest = {
  readonly options: NoteListOptions;
  readonly familyId: string | undefined;
};

export type NotesListStatus = "loading" | "ready" | "failed";

export type NotesListState = {
  readonly items: readonly NoteListItem[];
  readonly total: number;
  readonly status: NotesListStatus;
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly refresh: () => Promise<void>;
  readonly refreshQuietly: () => Promise<void>;
  readonly loadMore: () => Promise<void>;
};

export type NoteCardValues = {
  readonly updatedAt: Date;
  readonly progress: { readonly done: number; readonly total: number } | null;
  readonly shared: boolean;
  readonly pinned: boolean;
  readonly untitled: boolean;
};

export type NotesListSortPreference = {
  readonly sort: NotesListSortValue;
};

export type NotesOutletContext = {
  readonly rail: CollectionsRail;
  readonly families: readonly FamilySummary[];
};

export type NotesListSnapshot = {
  readonly items: readonly NoteListItem[];
  readonly total: number;
  readonly nextCursor: string | null;
  readonly status: NotesListStatus;
  readonly isLoadingMore: boolean;
  readonly loadMoreFailed: boolean;
};

export type NotesListPage =
  ReturnType<typeof webNotesClient.listNotes> extends Promise<infer Page> ? Page : never;
