// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewDay } from "../../../../calendar-views/use-calendar-view.js";

export type AgendaListProps = {
  readonly days: readonly CalendarViewDay[];
  readonly todayDate: string;
  readonly timeZone: string;
};
