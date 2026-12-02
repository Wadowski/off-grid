// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewEvent } from "../../../../../../calendar-views/use-calendar-view.js";

export type WeekHeaderRowsProps = {
  readonly days: readonly { readonly date: string }[];
  readonly allDay: readonly CalendarViewEvent[];
  readonly dayLetters: readonly string[];
  readonly selectedDate: string;
  readonly todayDate: string;
  readonly timeZone: string;
  readonly gutter: string;
  readonly desktop: boolean;
};
