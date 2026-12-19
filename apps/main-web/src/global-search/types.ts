// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileKind } from "@offgrid/ui";
import type { searchFiles, searchLinkableEvents } from "../files/files-api.js";
import type { Drive } from "../files/types.js";
import type { searchNoteHits } from "../notes/search-note-hits.js";
import type { searchListHits } from "../lists/search-list-hits.js";

export type SearchSourceId = "events" | "files" | "notes" | "lists";

export type SearchTab = "all" | SearchSourceId;

export type SearchIconKind = "event" | "note" | "list" | FileKind;

export type SearchSubtitle =
  | { readonly kind: "text"; readonly value: string }
  | { readonly kind: "inPath"; readonly path: string }
  | { readonly kind: "listType"; readonly listType: SearchListType }
  | {
      readonly kind: "inList";
      readonly listTitle: string;
      readonly listType: SearchListType;
    };

export type SearchListType = "general" | "shopping";

export type SearchTarget =
  | { readonly kind: "event"; readonly eventId: string }
  | { readonly kind: "file"; readonly driveId: string; readonly fileId: string }
  | { readonly kind: "folder"; readonly driveId: string; readonly folderId: string }
  | { readonly kind: "list"; readonly listId: string }
  | {
      readonly kind: "note";
      readonly noteId: string;
      readonly owner: string;
      readonly folder: string;
    };

export type NoteSearchTarget = Extract<SearchTarget, { readonly kind: "note" }>;

export type SearchResultItem = {
  readonly sourceId: SearchSourceId;
  readonly key: string;
  readonly title: string;
  readonly subtitle: SearchSubtitle | null;
  readonly iconKind: SearchIconKind;
  readonly target: SearchTarget;
};

export type SearchGroupLabelTextId =
  | "shell.search.groups.events"
  | "shell.search.groups.files"
  | "shell.search.groups.notes"
  | "shell.search.groups.lists";

export type SearchSourceHits<Raw> = {
  readonly items: readonly Raw[];
  readonly hasMore: boolean;
};

export type SearchSourcePage = {
  readonly items: readonly SearchResultItem[];
  readonly hasMore: boolean;
};

export type SearchNavigation = {
  readonly openEvent: (eventId: string) => void;
  readonly navigateTo: (path: string) => void;
};

export type SearchSource<Raw> = {
  readonly id: SearchSourceId;
  readonly labelTextId: SearchGroupLabelTextId;
  readonly search: (query: string, signal: AbortSignal) => Promise<SearchSourceHits<Raw>>;
  readonly toResultItem: (raw: Raw) => SearchResultItem;
  readonly open: (item: SearchResultItem, navigation: SearchNavigation) => void;
};

export type RegisteredSearchSource = {
  readonly id: SearchSourceId;
  readonly labelTextId: SearchGroupLabelTextId;
  readonly load: (query: string, signal: AbortSignal) => Promise<SearchSourcePage>;
  readonly open: (item: SearchResultItem, navigation: SearchNavigation) => void;
};

export type SearchSourceStatus = "idle" | "loading" | "ready" | "error";

export type SearchSourceState = {
  readonly status: SearchSourceStatus;
  readonly items: readonly SearchResultItem[];
  readonly hasMore: boolean;
};

export type SearchSourceStates = Readonly<Record<SearchSourceId, SearchSourceState>>;

export type SearchGroup = SearchSourceState & {
  readonly sourceId: SearchSourceId;
  readonly labelTextId: SearchGroupLabelTextId;
};

export type ListSearchResult = Awaited<ReturnType<typeof searchListHits>>["items"][number];

export type CalendarEventHit = Awaited<ReturnType<typeof searchLinkableEvents>>["events"][number];

export type NoteSearchItem = Awaited<ReturnType<typeof searchNoteHits>>["items"][number];

export type NoteSearchHit = {
  readonly note: NoteSearchItem;
  readonly viewerUserId: string | null;
};

export type FileSearchItem = Awaited<ReturnType<typeof searchFiles>>["items"][number];

export type FileSearchRow = {
  readonly hit: FileSearchItem;
  readonly driveName: Drive["name"];
};

export type FileSearchFileHit = Extract<FileSearchItem, { readonly isFolder: false }>;

export type FileSearchFolderHit = Extract<FileSearchItem, { readonly isFolder: true }>;

export type SearchCountLabel = {
  readonly atLeast: boolean;
  readonly count: number;
};

export type LiveAnnouncement =
  | { readonly textId: "shell.search.resultsFound"; readonly count: number }
  | { readonly textId: "shell.search.noResults" }
  | {
      readonly textId:
        | "shell.search.failed.events"
        | "shell.search.failed.files"
        | "shell.search.failed.notes"
        | "shell.search.failed.lists";
    };

export type GlobalSearchState = {
  readonly states: SearchSourceStates;
  readonly isPending: boolean;
  readonly retry: (sourceId: SearchSourceId) => void;
};
