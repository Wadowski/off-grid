// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import type { ListEventCreation } from "../types.js";

export const useListEventCreation = (listId: string): ListEventCreation => {
  const [creatingListId, setCreatingListId] = useState<string | null>(null);
  const [failedListId, setFailedListId] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const isCreating = creatingListId === listId;

  const start = useCallback(() => {
    setFailedListId(null);
    setCreatingListId(listId);
  }, [listId]);
  const stop = useCallback(() => {
    setCreatingListId(null);
    setIsPreparing(false);
  }, []);
  const failCalendars = useCallback(() => setFailedListId(listId), [listId]);

  return {
    isCreating,
    isPreparing: isCreating && isPreparing,
    calendarsFailed: failedListId === listId,
    start,
    stop,
    failCalendars,
    setIsPreparing,
  };
};
