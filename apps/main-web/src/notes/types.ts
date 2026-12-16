// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  noteFolderSchema,
  noteListItemSchema,
  noteListSortSchema,
  noteSchema,
  noteTagCountListSchema,
} from "@offgrid/contracts";
import type { RefObject } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import type { webNotesClient } from "../api/web-api-client.js";
import type { TreeNode } from "@offgrid/ui";
import type { CreateFolderStatus, FilesErrorTextId } from "../files/types.js";

export type NoteFolder = ReturnType<typeof noteFolderSchema.parse>;

export type NoteTagCount = ReturnType<typeof noteTagCountListSchema.parse>["tags"][number];

export type NoteOwner = string;

export type NoteOwnerScope = {
  readonly scope: "personal" | "family";
  readonly familyId?: string;
};

export type NotesSmartView = "all" | "pinned" | "archived" | "trash";

export type OpenNote = (noteId: string) => void;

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

export type LinkableNoteRow = {
  readonly id: NoteListItem["id"];
  readonly title: string;
  readonly ownerKind: "personal" | "family";
  readonly linked: boolean;
};

export type EditableSharedNoteRow = {
  readonly id: string;
  readonly title: string;
  readonly linked: boolean;
};

export type EditableSharedNoteGroupRows = {
  readonly sharedByUserId: SharedNotesGroup["sharedByUserId"];
  readonly sharedByDisplayName: SharedNotesGroup["sharedByDisplayName"];
  readonly rows: readonly EditableSharedNoteRow[];
};

export type EditableSharedNotesState = {
  readonly status: AsyncStatus;
  readonly groups: readonly SharedNotesGroup[];
  readonly retry: () => Promise<void>;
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

export type NoteRecord = ReturnType<typeof noteSchema.parse>;

export type NoteUpdateRequest = Parameters<typeof webNotesClient.updateNote>[1];

export type NoteCreateRequest = Parameters<typeof webNotesClient.createNote>[0];

export type NoteDraft = {
  readonly title: string;
  readonly content: string;
};

export type NoteSavedSnapshot = NoteDraft & {
  readonly version: number;
};

export type NoteLoadStatus = "loading" | "ready" | "failed" | "notFound";

export type NoteSaveStatus = "saved" | "dirty" | "saving" | "failed" | "conflict";

export type NoteSaveFlags = {
  readonly hasUnsavedChanges: boolean;
  readonly inFlight: boolean;
  readonly failed: boolean;
  readonly conflict: boolean;
};

export type NoteSaveOutcome =
  | { readonly kind: "saved"; readonly note: NoteRecord }
  | { readonly kind: "conflict" }
  | { readonly kind: "failed" };

export type NoteEditorMode = "preview" | "raw";

export type NoteNavigationState = {
  readonly openInEditMode: boolean;
};

export type NoteTodoToggleFn = typeof webNotesClient.toggleNoteTodo;

export type NoteTodoDeps = {
  readonly store: NoteEditorStore;
  readonly noteId: string;
  readonly familyId: string | undefined;
  readonly toggleNoteTodo: NoteTodoToggleFn;
  readonly notifyChanged: () => void;
  readonly save: () => Promise<void>;
  readonly reloadAfterConflict: () => void;
};

export type NoteFormat = "bold" | "italic" | "heading" | "taskList" | "codeBlock" | "link";

export type TextEdit = {
  readonly text: string;
  readonly selectionStart: number;
  readonly selectionEnd: number;
};

export type BreadcrumbLabel =
  | { readonly kind: "smartView"; readonly textId: SmartViewTitleTextId }
  | { readonly kind: "folder"; readonly name: string };

export type NoteEditorData = {
  readonly loadStatus: NoteLoadStatus;
  readonly note: NoteRecord | null;
  readonly saved: NoteSavedSnapshot | null;
  readonly draft: NoteDraft;
  readonly inFlight: boolean;
  readonly failed: boolean;
  readonly conflict: boolean;
};

export type NoteEditorState = {
  readonly loadStatus: NoteLoadStatus;
  readonly note: NoteRecord | null;
  readonly draft: NoteDraft;
  readonly saveStatus: NoteSaveStatus;
  readonly readOnly: boolean;
  readonly canToggleTodo: boolean;
  readonly setTitle: (title: string) => void;
  readonly setContent: (content: string) => void;
  readonly toggleTodo: (todoIndex: number, checked: boolean) => void;
  readonly flush: () => void;
  readonly reload: () => void;
  readonly keepMineAsCopy: (copyTitle: string) => Promise<string | null>;
};

export type TextSelection = {
  readonly start: number;
  readonly end: number;
};

export type NoteSnapshotRequest = {
  readonly title?: string;
  readonly content?: string;
};

export type NoteUpdateFn = typeof webNotesClient.updateNote;

export type NoteCreateFn = typeof webNotesClient.createNote;

export type NoteFetchFn = (noteId: string, familyId: string | undefined) => Promise<NoteEditorData>;

export type NoteEditorStore = {
  readonly data: { current: NoteEditorData };
  readonly timer: { current: number | null };
  readonly setData: (data: NoteEditorData) => void;
};

export type NoteSaveDeps = {
  readonly store: NoteEditorStore;
  readonly noteId: string;
  readonly familyId: string | undefined;
  readonly updateNote: NoteUpdateFn;
  readonly notifyChanged: () => void;
};

export type NoteReloadDeps = {
  readonly store: NoteEditorStore;
  readonly noteId: string;
  readonly familyId: string | undefined;
  readonly fetchData: NoteFetchFn;
};

export type NoteCopyDeps = {
  readonly store: NoteEditorStore;
  readonly owner: NoteOwner;
  readonly copyTitle: string;
  readonly createNote: NoteCreateFn;
  readonly notifyChanged: () => void;
  readonly reload: () => void;
};

export type NoteEditorView = {
  readonly loadStatus: NoteLoadStatus;
  readonly note: NoteRecord | null;
  readonly draft: NoteDraft;
  readonly saveStatus: NoteSaveStatus;
  readonly readOnly: boolean;
  readonly canToggleTodo: boolean;
};

export type MutableSelection = { current: TextSelection | null };

export type TextChange = (edit: TextEdit) => TextEdit;

export type TextChangeResult = {
  readonly content: string;
  readonly selection: TextSelection;
};

export type KeyboardShortcutEvent = {
  readonly key: string;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
};

export type RawKeyDownEvent = KeyboardShortcutEvent & {
  readonly preventDefault: () => void;
  readonly stopPropagation: () => void;
};

export type RawKeyDownOptions = {
  readonly readOnly: boolean;
  readonly insertLink: () => void;
};

export type Fence = { readonly char: string; readonly length: number };

export type NoteActionStatus = "idle" | "saving" | "failed";

export type RunNoteActionInput<T> = {
  readonly action: () => Promise<T>;
  readonly successTextId?: NoteActionSuccessTextId;
};

export type NoteActionSuccessTextId =
  | "notes.actions.pinned"
  | "notes.actions.unpinned"
  | "notes.actions.archived"
  | "notes.actions.unarchived"
  | "notes.actions.moved"
  | "notes.actions.movedToOwner"
  | "notes.actions.trashed"
  | "notes.actions.restored"
  | "notes.actions.purged"
  | "notes.folder.created"
  | "notes.folder.renamed"
  | "notes.folder.trashed";

export type NoteActionState = {
  readonly status: NoteActionStatus;
  readonly run: <T>(input: RunNoteActionInput<T>) => Promise<T | null>;
};

export type NoteMenuActionId =
  "pin" | "unpin" | "archive" | "unarchive" | "move" | "todo" | "set-time" | "trash";

export type NoteMenuNote = Pick<
  NoteListItem,
  "pinned" | "archived" | "todo" | "deletedAt" | "access"
>;

export type NoteMenuInput = {
  readonly note: NoteMenuNote;
  readonly owner: NoteOwner;
  readonly readOnly: boolean;
  readonly includeTodo: boolean;
  readonly includeSetTime?: boolean;
};

export type MoveTarget = {
  readonly owner: NoteOwner;
  readonly folderId: string | null;
};

export type MoveTargetFamily = {
  readonly family: NotesFamily;
  readonly folders: readonly NoteFolder[];
};

export type MoveTargetSection = {
  readonly owner: NoteOwner;
  readonly familyName: string | null;
  readonly isCurrentOwner: boolean;
  readonly noFolderDisabled: boolean;
  readonly nodes: readonly TreeNode[];
};

export type MoveConfirmKind = "same-owner" | "cross-owner";

export type NoteMenuHandlers = Partial<Record<NoteMenuActionId, () => void>>;

export type UseNoteMenuHandlersInput = {
  readonly noteId: string;
  readonly owner: NoteOwner;
  readonly pinned: boolean;
  readonly archived: boolean;
  readonly onDone: () => void;
};

export type TrashNotesSnapshot = {
  readonly status: NotesListStatus;
  readonly items: readonly NoteListItem[];
  readonly nextCursor: string | null;
  readonly isLoadingMore: boolean;
};

export type TrashNotesState = {
  readonly status: NotesListStatus;
  readonly items: readonly NoteListItem[];
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly loadMore: () => Promise<void>;
  readonly refresh: () => Promise<void>;
};

export type RenameNoteFolderState = {
  readonly status: CreateFolderStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly rename: (folderId: string, name: string) => Promise<boolean>;
};
export type MobileBackTarget = {
  readonly to: string;
  readonly label: BreadcrumbLabel | null;
};

export type ViewportMetrics = { readonly height: number; readonly offsetTop: number };

export type MentionPerson = {
  readonly userId: string;
  readonly displayName: string;
};

export type MentionQuery = {
  readonly start: number;
  readonly caret: number;
  readonly query: string;
};

export type MentionPickerItem = {
  readonly person: MentionPerson;
  readonly sharesName: boolean;
};

export type MentionPickerView =
  | { readonly kind: "closed" }
  | { readonly kind: "loading" }
  | { readonly kind: "noOne" }
  | { readonly kind: "list"; readonly items: readonly MentionPickerItem[] };

export type NoteMentionables = {
  readonly status: "loading" | "ready" | "failed";
  readonly people: readonly MentionPerson[];
};

export type MentionCombobox = {
  readonly expanded: boolean;
  readonly listId: string;
  readonly activeOptionId: string | undefined;
};

export type MentionSegment =
  | { readonly kind: "text"; readonly value: string }
  | { readonly kind: "mention"; readonly name: string };

export type MentionPickerControls = {
  readonly isOpen: boolean;
  readonly itemCount: number;
  readonly moveHighlight: (step: number) => void;
  readonly pickHighlighted: () => void;
  readonly close: () => void;
};

export type ListNoteMentionables = (
  noteId: string,
  familyId?: string,
) => Promise<{ readonly users: readonly MentionPerson[] }>;

export type MentionablesWithRefresh = NoteMentionables & {
  readonly refreshIfStale: () => void;
};

export type UseMentionPickerOptions = {
  readonly enabled: boolean;
  readonly content: string;
  readonly mentionables: MentionablesWithRefresh;
  readonly textareaRef: RefObject<HTMLTextAreaElement | null>;
  readonly commitTextResult: (result: TextChangeResult) => void;
};
