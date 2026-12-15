// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerPick, LinkPickerTargetType } from "../../link-picker/types.js";

export const pendingLinkedIds = (
  picks: readonly LinkPickerPick[],
  targetType: LinkPickerTargetType,
): ReadonlySet<string> =>
  new Set(picks.filter((pick) => pick.targetType === targetType).map((pick) => pick.targetId));
