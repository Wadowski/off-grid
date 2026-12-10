// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  BreadcrumbLabel,
  MobileBackTarget,
  NoteDraft,
  NoteOwner,
  NoteRecord,
  NoteSaveStatus,
} from "../../../../../../notes/types.js";

export type NoteEditorBodyProps = {
  readonly note: NoteRecord;
  readonly owner: NoteOwner;
  readonly draft: NoteDraft;
  readonly readOnly: boolean;
  readonly saveStatus: NoteSaveStatus;
  readonly breadcrumb: BreadcrumbLabel | null;
  readonly ownerLabel: string | null;
  readonly isFamily: boolean;
  readonly phone: boolean;
  readonly backTarget: MobileBackTarget;
  readonly onSetTitle: (title: string) => void;
  readonly onSetContent: (content: string) => void;
  readonly onFlush: () => void;
  readonly canToggleTodo: boolean;
  readonly onToggleTodo: (todoIndex: number, checked: boolean) => void;
  readonly onReload: () => void;
  readonly onKeepCopy: () => void;
  readonly onTrashed: () => void;
};
