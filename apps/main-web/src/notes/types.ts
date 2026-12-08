// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { noteFolderSchema, noteTagCountListSchema } from "@offgrid/contracts";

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

export type CollectionCounts = {
  readonly all: number;
  readonly pinned: number;
  readonly archived: number;
  readonly trash: number;
};
