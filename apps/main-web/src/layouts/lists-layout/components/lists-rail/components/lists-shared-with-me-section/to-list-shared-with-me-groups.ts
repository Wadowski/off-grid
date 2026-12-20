// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedWithMeGroup } from "@offgrid/ui";
import type { ListSharedWithMeGroup } from "../../../../../../list-shares/types.js";

export const toListSharedWithMeGroups = (
  groups: readonly ListSharedWithMeGroup[],
): readonly SharedWithMeGroup[] =>
  groups.map((group) => ({
    sharedByUserId: group.sharedByUserId,
    sharedByDisplayName: group.sharedByDisplayName,
    items: group.lists.map((list) => ({ id: list.id, title: list.title })),
  }));
