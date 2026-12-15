// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import type { LinkPickerPick } from "../../link-picker/types.js";

export const toPendingLinkItems = (
  picks: readonly LinkPickerPick[],
  onRemove: (pick: LinkPickerPick) => void,
): EntityLinkItem[] =>
  picks.map((pick) => ({
    id: `${pick.targetType}-${pick.targetId}`,
    entityType: pick.targetType,
    title: pick.label,
    onRemove: () => onRemove(pick),
  }));
