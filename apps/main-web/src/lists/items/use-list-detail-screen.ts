// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useListAssignees } from "./use-list-assignees.js";
import { useListDetail } from "./use-list-detail.js";
import { useListItemActions } from "./use-list-item-actions.js";
import { useListItems } from "./use-list-items.js";
import { useListReadOnly } from "./use-list-read-only.js";
import { toListItemGroups } from "./to-list-item-groups.js";

export const useListDetailScreen = (listId: string) => {
  const detail = useListDetail(listId);
  const items = useListItems(listId);
  const actions = useListItemActions(listId, items);
  const list = detail.resource.status === "ready" ? detail.resource.list : null;
  const assignees = useListAssignees(listId, list?.ownerFamilyId ?? null);
  const { readOnly, isResolved, canManage } = useListReadOnly(listId, list);
  const canCreateEvent = isResolved && !readOnly;
  const groups = toListItemGroups(items.state.items);
  const isLoading = detail.resource.status === "loading" || items.state.status === "loading";
  const isFailed = detail.resource.status === "failed" || items.state.status === "failed";
  const isReady = !isLoading && !isFailed && detail.resource.status === "ready";
  const retryAll = () => {
    void detail.retry();
    void items.reload();
  };

  return {
    detail,
    items,
    actions,
    assignees,
    readOnly,
    canCreateEvent,
    canManage: isReady && canManage,
    groups,
    isLoading,
    isFailed,
    isReady,
    retryAll,
  };
};
