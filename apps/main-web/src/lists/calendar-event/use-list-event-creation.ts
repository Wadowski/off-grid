// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import type { CalendarProblem, ListEventCreation, ReportedCalendarProblem } from "../types.js";

export const useListEventCreation = (listId: string): ListEventCreation => {
  const [creatingListId, setCreatingListId] = useState<string | null>(null);
  const [reported, setReported] = useState<ReportedCalendarProblem | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const isCreating = creatingListId === listId;

  const start = useCallback(() => {
    setReported(null);
    setCreatingListId(listId);
  }, [listId]);
  const stop = useCallback(() => {
    setCreatingListId(null);
    setIsPreparing(false);
  }, []);
  const reportCalendarProblem = useCallback(
    (problem: CalendarProblem) => setReported({ listId, problem }),
    [listId],
  );

  return {
    isCreating,
    isPreparing: isCreating && isPreparing,
    calendarProblem: reported?.listId === listId ? reported.problem : null,
    start,
    stop,
    reportCalendarProblem,
    setIsPreparing,
  };
};
