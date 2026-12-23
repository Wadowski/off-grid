// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo } from "react";
import { useListSharedWithMe } from "../../list-shares/use-list-shared-with-me.js";
import type { ListAccess } from "./types.js";

export const useListReadOnly = (listId: string | null): ListAccess => {
  const shared = useListSharedWithMe();
  const readOnly = useMemo(
    () =>
      shared.groups.some((group) =>
        group.lists.some((list) => list.id === listId && list.accessType === "view"),
      ),
    [listId, shared.groups],
  );
  return { readOnly, isResolved: shared.hasLoaded };
};
