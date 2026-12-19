// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { noteShareSchema, noteShareTargetSchema } from "@offgrid/contracts";
import type {
  ShareLevel,
  SharesState,
  ShareTargetsState as UiShareTargetsState,
} from "@offgrid/ui";

export type NoteShare = ReturnType<typeof noteShareSchema.parse>;

export type NoteShareTarget = ReturnType<typeof noteShareTargetSchema.parse>;

export type NoteShareLevel = ShareLevel;

export type ShareErrorTextId =
  | "notes.share.targetRefused"
  | "notes.share.forbidden"
  | "notes.share.notFound"
  | "notes.share.saveFailed"
  | "notes.share.listFailed"
  | "notes.share.searchFailed";

export type NoteSharesState = SharesState;

export type ShareTargetsState = UiShareTargetsState;

export type ShareTargetPage = {
  readonly users: readonly NoteShareTarget[];
  readonly nextCursor: string | null;
};

export type ShareNoteAccess = "view" | "edit" | "manage";
