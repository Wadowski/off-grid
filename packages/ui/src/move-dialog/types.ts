// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { TreeNode } from "../tree/types.js";

export type MoveTargetGroupTestIds = {
  readonly group: string;
  readonly noFolder: string;
  readonly tree: string;
};

export type MoveDialogSection = {
  readonly key: string;
  readonly familyName: string | null;
  readonly noFolderDisabled: boolean;
  readonly nodes: readonly TreeNode[];
  readonly testIds: MoveTargetGroupTestIds;
};

export type MoveDialogSelection = {
  readonly key: string;
  readonly folderId: string | null;
};

export type MoveDialogLabels = {
  readonly personal: ParseKeys;
  readonly noFolder: ParseKeys;
  readonly folders: ParseKeys;
  readonly title: ParseKeys;
  readonly hint: ParseKeys;
  readonly crossOwnerNotice: ParseKeys;
  readonly cancel: ParseKeys;
  readonly submit: ParseKeys;
};

export type MoveDialogTestIds = {
  readonly dialog: string;
  readonly cancel: string;
  readonly submit: string;
};

export type MoveDialogProps = {
  readonly labels: MoveDialogLabels;
  readonly testIds: MoveDialogTestIds;
  readonly headingId: string;
  readonly titleValue: string;
  readonly narrow: boolean;
  readonly dismissOnBackdropClick: boolean;
  readonly sections: readonly MoveDialogSection[];
  readonly selection: MoveDialogSelection | null;
  readonly showCrossOwnerNotice: boolean;
  readonly canSubmit: boolean;
  readonly onSelect: (key: string, folderId: string | null) => void;
  readonly onCancel: () => void;
  readonly onSubmit: () => void;
};
