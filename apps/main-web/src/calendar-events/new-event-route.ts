// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewKind } from "@offgrid/contracts";
import { LISTS_ROUTE_ROOT } from "../lists/constants.js";
import { DEFAULT_CALENDAR_VIEW, isCalendarViewKind } from "../calendar-views/view-navigation.js";
import { CALENDAR_PATH_PREFIX, FILES_PATH_PREFIX, NEW_EVENT_PATH } from "./constants.js";
import type { LocationParts } from "./types.js";

export const backgroundOf = ({ pathname, search }: LocationParts): string => `${pathname}${search}`;

export const readBackground = (state: unknown): string | undefined => {
  if (typeof state !== "object" || state === null || !("background" in state)) {
    return undefined;
  }
  const background = state.background;
  return typeof background === "string" &&
    [CALENDAR_PATH_PREFIX, FILES_PATH_PREFIX, LISTS_ROUTE_ROOT].some((prefix) =>
      background.startsWith(prefix),
    )
    ? background
    : undefined;
};

export const viewOfBackground = (background: string | undefined): CalendarViewKind => {
  const pathname = background?.split("?")[0] ?? "";
  const [, , segment] = pathname.split("/");
  return isCalendarViewKind(segment) ? segment : DEFAULT_CALENDAR_VIEW;
};

export const newEventTarget = (from: LocationParts) => ({
  to: { pathname: NEW_EVENT_PATH, search: from.search },
  state: { background: backgroundOf(from) },
});
