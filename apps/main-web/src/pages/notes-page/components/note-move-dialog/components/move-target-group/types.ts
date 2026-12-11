// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MoveTargetSection } from "../../../../../../notes/types.js";

export type MoveTargetGroupProps = {
  readonly section: MoveTargetSection;
  readonly selectedFolderId: string | null | undefined;
  readonly onSelect: (folderId: string | null) => void;
};
