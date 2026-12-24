// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo } from "react";
import { useListSharedWithMe } from "../../list-shares/use-list-shared-with-me.js";
import type { ListAccess } from "./types.js";

export const useListReadOnly = (listId: string | null): ListAccess => {
  const shared = useListSharedWithMe();
  const received = useMemo(
    () => shared.groups.flatMap((group) => group.lists).find((list) => list.id === listId),
    [listId, shared.groups],
  );
  return {
    readOnly: received?.accessType === "view",
    isResolved: shared.hasLoaded,
    canManage: shared.hasLoaded && received === undefined,
  };
};
