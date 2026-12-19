// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { MoveDialogSection } from "../../types.js";

export type MoveTargetGroupLabels = {
  readonly personal: ParseKeys;
  readonly noFolder: ParseKeys;
  readonly folders: ParseKeys;
};

export type MoveTargetGroupProps = {
  readonly labels: MoveTargetGroupLabels;
  readonly section: MoveDialogSection;
  readonly selectedFolderId: string | null | undefined;
  readonly onSelect: (folderId: string | null) => void;
};
