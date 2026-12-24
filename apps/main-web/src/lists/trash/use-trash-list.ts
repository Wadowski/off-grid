// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { useToast } from "../../toasts/use-toast.js";
import { notifyListsChanged } from "../notify-lists-changed.js";

export const useTrashList = () => {
  const [pending, setPending] = useState(false);
  const { showToast } = useToast();

  const trash = useCallback(
    async (listId: string): Promise<boolean> => {
      setPending(true);
      try {
        await webListsClient.trashList(listId);
        notifyListsChanged();
        showToast({ tone: "success", textId: "lists.actions.trashed" });
        return true;
      } catch {
        showToast({ tone: "error", textId: "lists.actions.trashFailed" });
        return false;
      } finally {
        setPending(false);
      }
    },
    [showToast],
  );

  return { pending, trash };
};
