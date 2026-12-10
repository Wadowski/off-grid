// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "../../async-resource/types.js";
import type { noteShareSchema, noteShareTargetSchema } from "@offgrid/contracts";

export type NoteShare = ReturnType<typeof noteShareSchema.parse>;

export type NoteShareTarget = ReturnType<typeof noteShareTargetSchema.parse>;

export type NoteShareLevel = "view" | "edit";

export type ShareErrorTextId =
  | "notes.share.targetRefused"
  | "notes.share.forbidden"
  | "notes.share.notFound"
  | "notes.share.saveFailed"
  | "notes.share.listFailed"
  | "notes.share.searchFailed";

export type NoteSharesState = {
  readonly loadStatus: AsyncStatus;
  readonly shares: readonly NoteShare[];
  readonly pendingUserId: string | null;
  readonly actionErrorTextId: ShareErrorTextId | null;
  readonly reload: () => void;
  readonly share: (userId: string, level: NoteShareLevel) => Promise<boolean>;
  readonly changeLevel: (userId: string, level: NoteShareLevel) => void;
  readonly remove: (userId: string) => void;
};

export type ShareTargetsState = {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly status: AsyncStatus;
  readonly targets: readonly NoteShareTarget[];
  readonly nextCursor: string | null;
  readonly loadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly loadMore: () => void;
  readonly retry: () => void;
};

export type ShareTargetPage = {
  readonly users: readonly NoteShareTarget[];
  readonly nextCursor: string | null;
};

export type ShareNoteAccess = "view" | "edit" | "manage";
