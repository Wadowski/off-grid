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
  readonly todo: number;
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
  readonly todo?: "true";
};

// How a to-do's end date reads against the person's today. `kind` is never conveyed by colour
// alone: the card shows the text too.
export type TodoDueLabel = {
  readonly kind: "overdue" | "today" | "upcoming" | "none";
  readonly date: string | null;
};

export type NoteTodoStatus = "idle" | "saving" | "failed";

export type NoteTodoState = {
  readonly status: NoteTodoStatus;
  readonly errorTextId: "notes.todo.saveFailed" | null;
  readonly set: (
    noteId: string,
    familyId: string | undefined,
    dueOn: string | null,
  ) => Promise<boolean>;
  readonly clear: (noteId: string, familyId: string | undefined) => Promise<boolean>;
};

export type TodoSourceState = {
  readonly owner: NoteOwner;
  readonly items: readonly NoteListItem[];
  readonly total: number;
  readonly nextCursor: string | null;
};

export type TodoNotesState = {
  readonly status: NotesListStatus;
  readonly items: readonly NoteListItem[];
  readonly total: number;
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly refresh: () => Promise<void>;
  readonly refreshQuietly: () => Promise<void>;
  readonly loadMore: () => Promise<void>;
};

export type NoteSort = "updated" | "created";

export type NoteDirection = "asc" | "desc";

export type NoteViewMode = "list" | "grid";

export type NoteViewOption = {
  readonly value: NoteViewMode;
  readonly icon: string;
  readonly ariaLabelTextId: "notes.mobile.viewGrid" | "notes.mobile.viewList";
};

export type NoteListItem = ReturnType<typeof noteListItemSchema.parse>;

// The sorts the person can pick. The to-do view sorts by end date (due) on its own query, so the
// sort menu does not offer it.
export type NotesListSortValue = Exclude<ReturnType<typeof noteListSortSchema.parse>, "due">;

export type NoteSortOption = {
  readonly sort: NoteSort;
  readonly direction: NoteDirection;
  readonly labelTextId: NoteSortLabelTextId;
};

export type NoteSortLabelTextId =
  | "notes.mobile.sortUpdatedDesc"
  | "notes.mobile.sortUpdatedAsc"
  | "notes.mobile.sortCreatedDesc"
  | "notes.mobile.sortCreatedAsc";

export type FolderNotesQuery = {
  readonly search: string;
  readonly sort: NoteSort;
  readonly direction: NoteDirection;
  readonly tags: readonly string[];
  readonly openTodosOnly: boolean;
};

export type FolderNotesRequest = {
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly query: FolderNotesQuery;
};

export type FolderNotesStatus = AsyncStatus;

export type FolderNotesState = {
  readonly status: FolderNotesStatus;
  readonly items: readonly NoteListItem[];
  readonly total: number;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly loadMore: () => void;
  readonly retry: () => void;
};

export type TodoProgress = {
  readonly done: number;
  readonly total: number;
  readonly percent: number;
};

export type SmartViewTitleTextId =
  "notes.rail.allNotes" | "notes.rail.pinned" | "notes.rail.archived" | "notes.rail.trash";

export type NoteListOptions = NonNullable<Parameters<typeof webNotesClient.listNotes>[0]>;

export type SharedNotesGroup = Awaited<
  ReturnType<typeof webNotesClient.listSharedWithMe>
>["groups"][number];

export type SharedWithMeState = {
  readonly status: AsyncStatus;
  readonly groups: readonly SharedNotesGroup[];
  readonly refresh: () => Promise<void>;
  readonly retry: () => Promise<void>;
};

export type SharedNote = Awaited<ReturnType<typeof webNotesClient.getNote>>;

export type SharedNoteStatus = "loading" | "ready" | "notShared" | "failed";

export type SharedNoteState = {
  readonly status: SharedNoteStatus;
  readonly note: SharedNote | null;
  readonly retry: () => void;
};

export type NotesFamily = {
  readonly id: string;
  readonly name: string;
};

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
  readonly families: readonly NotesFamily[];
  readonly shared: SharedWithMeState;
  readonly openNewFolder: () => void;
};

export type ComposeStatus = "idle" | "saving" | "failed";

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
