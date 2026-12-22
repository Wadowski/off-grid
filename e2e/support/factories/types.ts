// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { JsonResponse } from "./instance-admin.js";
export type Drive = {
  id: string;
  familyId: string | null;
  name: string;
  createdAt: string;
};

export type FilesWorld = {
  drives: Record<string, Drive[]>;
  personalDriveIds: Record<string, string>;
  familyDriveIds: Record<string, string>;
  folderIds?: Record<string, string>;
  fileIds?: Record<string, string>;
};

export type FileItem = { id: string; name: string; isFolder: boolean; parentId: string | null };

export type FileVersionEntry = { id: string; number: number };

export type Container = { kind: "drive" | "folder"; id: string };

export type DownloadResponse = { status: number; headers: Record<string, string>; body: string };

export type NoticeType =
  | "password-changed"
  | "recovery-code-regenerated"
  | "event-invited"
  | "event-reminder"
  | "note-shared";

export type ListedCalendar = {
  id: string;
  name: string;
  familyId: string | null;
  isDefault: boolean;
};

export type StoredNote = {
  id: string;
  title: string;
  ownerName: string;
  familyId: string | null;
};

export type StoredFolder = {
  id: string;
  ownerName: string;
  familyId: string | null;
};

export type StoredList = {
  id: string;
  title: string;
  ownerName: string;
  familyId: string | null;
  familyName?: string;
};

export type ListItemBody = { id: string; version: number; mentions: unknown[] };

export type StoredListItem = {
  id: string;
  version: number;
  mentions: unknown[];
  familyId: string | null;
};

export type ListItemRowBody = {
  readonly id: string;
  readonly text: string;
  readonly status: string;
  readonly checked: boolean;
  readonly version: number;
};

export type ListsWorld = {
  lists: Record<string, StoredList>;
  items?: Record<string, StoredListItem>;
};

export type NotesWorld = {
  notes: Record<string, StoredNote>;
  viewedVersions: Record<string, number>;
  activeFamilies: Record<string, string>;
  lastList?: NoteListEntry[];
  lastTags?: NoteTagCountEntry[];
  folders?: Record<string, StoredFolder>;
  contents?: Record<string, string>;
  lastMove?: JsonResponse;
  familyAdmins?: string[];
  lastShared?: SharedNotesGroupEntry[];
};

export type SharedNotesGroupEntry = {
  sharedByUserId: string;
  sharedByDisplayName: string;
  notes: { id: string; title: string; accessType: string }[];
};

export type NoteListEntry = {
  id: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  tags: string[];
  openTodoCount: number;
  totalTodoCount: number;
};

export type NoteTagCountEntry = {
  tag: string;
  count: number;
};

export type NoteQuery = Record<string, string>;

export type ShareLevel = "view" | "edit";
export type MentionNotice = {
  readonly id: string;
  readonly type: string;
  readonly category: string;
  readonly readAt: string | null;
  readonly data: Record<string, string>;
};

export type ListScopeName = "personal" | "family";
export type ListTypeName = "general" | "shopping";
export type ListShareAccess = "view" | "edit";
