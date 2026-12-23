// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { HiddenCalendars } from "../../../../calendar-views/events-by-calendar.js";
import type { CalendarViewEvent } from "../../../../calendar-views/use-calendar-view.js";

export type DaySidePanelProps = {
  readonly date: string;
  readonly todayDate: string;
  readonly events: readonly CalendarViewEvent[];
  readonly hidden: HiddenCalendars;
  readonly timeZone: string;
  readonly now: Date;
};
