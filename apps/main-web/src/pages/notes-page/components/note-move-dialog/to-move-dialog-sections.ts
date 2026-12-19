// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MoveDialogSection } from "@offgrid/ui";
import type { MoveTargetSection } from "../../../../notes/types.js";

export const toMoveDialogSections = (sections: readonly MoveTargetSection[]): MoveDialogSection[] =>
  sections.map((section) => ({
    key: section.owner,
    familyName: section.familyName,
    noFolderDisabled: section.noFolderDisabled,
    nodes: section.nodes,
    testIds: {
      group: `note-move-group-${section.owner}`,
      noFolder: `note-move-no-folder-${section.owner}`,
      tree: `note-move-tree-${section.owner}`,
    },
  }));
