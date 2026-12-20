// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback } from "react";
import { useToast } from "../../toasts/use-toast.js";
import { webListsClient } from "../../api/web-api-client.js";
import { toCheckedStatus } from "./to-checked-status.js";
import { toListItemOutcomeToast } from "./to-list-item-outcome-toast.js";
import { toListItemText } from "./to-list-item-text.js";
import type { ListItem, ListItemWriter, ListItemWriteOutcome } from "./types.js";

export const useListItemActions = (listId: string | null, writer: ListItemWriter) => {
  const { showToast } = useToast();
  const { writeItem, removeItem, insertItem, reload } = writer;

  const reportOutcome = useCallback(
    (outcome: ListItemWriteOutcome): ListItemWriteOutcome => {
      const toast = toListItemOutcomeToast(outcome);
      if (toast !== null) {
        showToast(toast);
      }
      return outcome;
    },
    [showToast],
  );

  const setChecked = useCallback(
    async (item: ListItem, checked: boolean): Promise<ListItemWriteOutcome> => {
      const status = toCheckedStatus(item.listType, checked);
      if (status === undefined) {
        return reportOutcome("failed");
      }
      return reportOutcome(
        await writeItem(item.id, { checked, status }, (expectedVersion) =>
          webListsClient.setListItemChecked(item.id, checked, expectedVersion),
        ),
      );
    },
    [reportOutcome, writeItem],
  );

  const setStatus = useCallback(
    async (item: ListItem, status: string): Promise<ListItemWriteOutcome> =>
      reportOutcome(
        await writeItem(item.id, { status }, (expectedVersion) =>
          webListsClient.updateListItem(item.id, { expectedVersion, status }),
        ),
      ),
    [reportOutcome, writeItem],
  );

  const setAssignee = useCallback(
    async (item: ListItem, assigneeUserId: string | null): Promise<ListItemWriteOutcome> =>
      reportOutcome(
        await writeItem(item.id, { assigneeUserId }, (expectedVersion) =>
          webListsClient.updateListItem(item.id, { expectedVersion, assigneeUserId }),
        ),
      ),
    [reportOutcome, writeItem],
  );

  const setText = useCallback(
    async (item: ListItem, rawText: string): Promise<ListItemWriteOutcome> => {
      const text = toListItemText(rawText);
      if (text === null) {
        return reportOutcome("failed");
      }
      return reportOutcome(
        await writeItem(item.id, { text }, (expectedVersion) =>
          webListsClient.updateListItem(item.id, { expectedVersion, text }),
        ),
      );
    },
    [reportOutcome, writeItem],
  );

  const restore = useCallback(
    async (itemId: string): Promise<void> => {
      try {
        await webListsClient.restoreListItem(itemId);
        await reload();
      } catch {
        showToast({ tone: "error", textId: "lists.items.saveFailed" });
      }
    },
    [reload, showToast],
  );

  const trash = useCallback(
    async (item: ListItem): Promise<ListItemWriteOutcome> => {
      const outcome = await removeItem(item.id, () => webListsClient.trashListItem(item.id));
      if (outcome === "saved") {
        showToast({
          tone: "success",
          textId: "lists.items.trashed",
          action: { textId: "lists.items.restore", onAction: () => void restore(item.id) },
        });
        return outcome;
      }
      return reportOutcome(outcome);
    },
    [removeItem, reportOutcome, restore, showToast],
  );

  const add = useCallback(
    async (rawText: string): Promise<boolean> => {
      const text = toListItemText(rawText);
      if (listId === null || text === null) {
        return false;
      }
      try {
        insertItem(await webListsClient.createListItem(listId, { text }));
        return true;
      } catch {
        showToast({ tone: "error", textId: "lists.items.addFailed" });
        return false;
      }
    },
    [insertItem, listId, showToast],
  );

  return { setChecked, setStatus, setAssignee, setText, trash, restore, add };
};
