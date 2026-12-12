// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkType, LinkedTextId } from "./types.js";

export const LINK_UNAVAILABLE_STATUSES: readonly number[] = [404, 409];

export const LINK_FORBIDDEN_STATUS = 403;

export const LINKED_TEXT_IDS: Readonly<Record<EntityLinkType, LinkedTextId>> = {
  "calendar-event": "linkPicker.linked.calendar-event",
  file: "linkPicker.linked.file",
  note: "linkPicker.linked.note",
};
