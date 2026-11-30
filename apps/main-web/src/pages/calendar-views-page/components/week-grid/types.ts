// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewDay } from "../../../../calendar-views/use-calendar-view.js";

export type WeekCardStyle = "compact" | "detailed";

export type WeekGridSize = {
  readonly hourPx: number;
  readonly gutter: string;
  readonly scrollHeight: string;
  readonly scrollFocusable: boolean;
  readonly card: WeekCardStyle;
};

export type WeekGridProps = {
  readonly days: readonly CalendarViewDay[];
  readonly selectedDate: string;
  readonly todayDate: string;
  readonly timeZone: string;
  readonly now: Date;
  readonly size?: WeekGridSize;
};
