// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { ActingContext, LinkableEnd, LinkEndpoint } from "../../types.js";
import { findVisibleCalendarEventTitles } from "./find-visible-calendar-event-titles.js";
import { findVisibleFileTitles } from "./find-visible-file-titles.js";
import { findVisibleNoteTitles } from "./find-visible-note-titles.js";

export const findVisibleLinkableTitles = async (
  tx: ModuleTransaction,
  acting: ActingContext,
  endpoints: readonly LinkEndpoint[],
): Promise<LinkableEnd[]> => {
  const calendarTitles = await findVisibleCalendarEventTitles(tx, endpoints);
  const fileTitles = await findVisibleFileTitles(tx, endpoints);
  const noteTitles = await findVisibleNoteTitles(tx, acting, endpoints);
  return [...calendarTitles, ...fileTitles, ...noteTitles];
};
