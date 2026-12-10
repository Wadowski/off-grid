// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formatLinkEventDay } from "../../files/format-link-event-day.js";
import type { CalendarEventHit } from "../types.js";

export const formatEventWhen = (event: CalendarEventHit): string =>
  event.isAllDay && event.startDate !== null
    ? formatLinkEventDay(event.startDate)
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
        new Date(event.startsAt),
      );
