// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListSharedWithMeGroup } from "../../../../../../list-shares/types.js";

export const canEditSharedList = (
  groups: readonly ListSharedWithMeGroup[],
  listId: string,
): boolean =>
  groups.some((group) =>
    group.lists.some((list) => list.id === listId && list.accessType === "edit"),
  );
