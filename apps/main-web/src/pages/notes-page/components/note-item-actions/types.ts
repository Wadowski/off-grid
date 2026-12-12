// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteListItem, NoteOwner } from "../../../../notes/types.js";

export type NoteItemActionsTarget = Pick<
  NoteListItem,
  | "id"
  | "title"
  | "folderId"
  | "pinned"
  | "archived"
  | "todo"
  | "todoDueOn"
  | "deletedAt"
  | "access"
>;

export type NoteItemActionsProps = {
  readonly note: NoteItemActionsTarget;
  readonly owner: NoteOwner;
  readonly folder: string;
  readonly isOpen: boolean;
  readonly includeTodo: boolean;
  readonly includeSetTime?: boolean;
  readonly triggerTestId: string;
  readonly onFlush?: () => void;
  readonly onDone?: () => void;
};
