// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER } from "./constants.js";
import { toMoveTargetSection } from "./to-move-target-section.js";
import type { MoveTarget, MoveTargetFamily, MoveTargetSection, NoteFolder } from "./types.js";

export const toMoveTargets = (
  source: MoveTarget,
  personalFolders: readonly NoteFolder[],
  families: readonly MoveTargetFamily[],
): MoveTargetSection[] => [
  toMoveTargetSection(PERSONAL_OWNER, null, source, personalFolders),
  ...families.map(({ family, folders }) =>
    toMoveTargetSection(family.id, family.name, source, folders),
  ),
];
