// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { DAY_MS } from "@offgrid/background-worker";
import {
  familyMemberAddedV1,
  familyMemberRemovedV1,
  familyMemberUpdatedV1,
} from "@offgrid/contracts";
import { z } from "zod";

export const FAMILY_MEMBER_ROLE_EVENTS = [
  familyMemberAddedV1,
  familyMemberUpdatedV1,
  familyMemberRemovedV1,
] as const;

export const UNKNOWN_PERSON_NAME = "Unknown person";

export const SHARE_TARGET_REFUSED_MESSAGE = "This person cannot be chosen.";

export const MAX_LIST_MENTIONS = 50;

export const LIST_VERSION_CONFLICT_MESSAGE = "The list was changed in the meantime.";

export const NO_FAMILY_MESSAGE = "This needs an active family.";

export const INVALID_CURSOR_MESSAGE = "The cursor is not valid for this list.";

export const LIST_EVENT_LINK_ATTEMPTS = 20;

export const LIST_EVENT_LINK_RETRY_DELAY_MS = 250;

export const LIST_EVENT_REMOVE_ATTEMPTS = 3;

export const NOT_SHOPPING_LIST_MESSAGE = "Only a shopping list can create a calendar event.";

export const CALENDAR_EVENT_INVALID_MESSAGE = "The calendar event cannot be created.";

export const LIST_EVENT_LINK_FAILED_MESSAGE = "The event could not be linked to the list.";

export const LIST_EVENT_FORBIDDEN_MESSAGE = "You cannot create a calendar event from this list.";

export const LISTS_TRASH_PURGE_INTERVAL_MS = DAY_MS;

export const LISTS_TRASH_PURGE_FIRST_RUN_DELAY_MS = 2 * 60 * 1000;

export const LISTS_TRASH_PURGE_PAGE_SIZE = 100;

export const LIST_SORT_COLUMN = {
  updated: "updatedAt",
  created: "createdAt",
  title: "title",
} as const;

export const listCursorSchema = z.strictObject({
  sortValue: z.string().max(500),
  id: z.uuid(),
});

export const suggestionCursorSchema = z.strictObject({
  prefix: z.boolean(),
  useCount: z.number().int().min(1),
  updatedAt: z.iso.datetime(),
  normalizedText: z.string().min(1).max(500),
});
