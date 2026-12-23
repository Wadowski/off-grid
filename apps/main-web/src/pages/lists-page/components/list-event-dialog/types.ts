// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarProblem } from "../../../../lists/types.js";

export type ListEventDialogProps = {
  readonly listId: string;
  readonly listTitle: string;
  readonly listFamilyId: string | null;
  readonly onClose: () => void;
  readonly onCalendarProblem: (problem: CalendarProblem) => void;
  readonly onPreparingChange: (isPreparing: boolean) => void;
};
