// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MoveTarget, MoveTargetSection } from "../../../../notes/types.js";

export type MoveSelection = MoveTarget;

export type NoteMoveDialogProps = {
  readonly noteId: string;
  readonly title: string;
  readonly source: MoveTarget;
  readonly sections: readonly MoveTargetSection[];
  readonly narrow: boolean;
  readonly onCancel: () => void;
  readonly onMoved: (target: MoveSelection, noteId: string) => void;
};
