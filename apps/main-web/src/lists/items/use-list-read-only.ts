// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { useListSharedWithMe } from "../../list-shares/use-list-shared-with-me.js";
import { useSession } from "../../session/use-session.js";
import type { ListsOutletContext } from "../types.js";
import { isOwnedByCaller } from "./is-owned-by-caller.js";
import type { ListAccess, ListOwner } from "./types.js";

export const useListReadOnly = (listId: string | null, list: ListOwner | null): ListAccess => {
  const shared = useListSharedWithMe();
  const session = useSession();
  const families = useOutletContext<ListsOutletContext | null>()?.families ?? [];
  const received = useMemo(
    () => shared.groups.flatMap((group) => group.lists).find((entry) => entry.id === listId),
    [listId, shared.groups],
  );
  const userId = session.status === "signedIn" ? session.user.id : null;
  const canManage = list !== null && isOwnedByCaller(list, userId, families);
  return {
    readOnly: !canManage && received?.accessType === "view",
    isResolved: canManage || shared.hasLoaded,
    canManage,
  };
};
