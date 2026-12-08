// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { noteFolderSchema, noteTagCountListSchema } from "@offgrid/contracts";
import type { AsyncStatus } from "../async-resource/types.js";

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
};
