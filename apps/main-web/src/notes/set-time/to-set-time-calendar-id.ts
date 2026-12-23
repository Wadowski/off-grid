// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toDefaultCalendarId } from "../../calendars/to-default-calendar-id.js";
import type { Calendar } from "../../calendars/types.js";
import { PERSONAL_OWNER, SHARED_OWNER } from "../constants.js";
import type { NoteOwner } from "../types.js";

export const toSetTimeCalendarId = (calendars: readonly Calendar[], owner: NoteOwner): string =>
  toDefaultCalendarId(calendars, owner === PERSONAL_OWNER || owner === SHARED_OWNER ? null : owner);
