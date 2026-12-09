// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkKindAdapter } from "../../../types.js";
import { resolveCalendarEventEnds } from "./resolve-calendar-event-ends.js";

export const calendarEventLinkKind: LinkKindAdapter = {
  type: "calendar-event",
  endGovernsLinks: false,
  resolveEnds: (tx, _acting, entityIds) => resolveCalendarEventEnds(tx, entityIds),
};
