// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { useToast } from "../toasts/use-toast.js";
import { notifyListsChanged } from "./notify-lists-changed.js";
import { restoreList } from "./restore-list.js";
import type { ListsRestoreStatus } from "./types.js";

export const useRestoreList = () => {
  const [status, setStatus] = useState<ListsRestoreStatus>("idle");
  const { showToast } = useToast();

  const restore = useCallback(
    async (listId: string): Promise<void> => {
      setStatus("saving");
      try {
        await restoreList(listId);
        setStatus("idle");
        notifyListsChanged();
        showToast({ tone: "success", textId: "lists.trash.restored" });
      } catch {
        setStatus("failed");
        showToast({ tone: "error", textId: "lists.trash.restoreFailed" });
      }
    },
    [showToast],
  );

  return { status, restore };
};
