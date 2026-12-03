// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkEndpoint } from "../../types.js";
import { findVisibleCalendarEventTitles } from "./find-visible-calendar-event-titles.js";
import { findVisibleFileTitles } from "./find-visible-file-titles.js";

export const findVisibleLinkableTitles = async (
  tx: ModuleTransaction,
  endpoints: readonly LinkEndpoint[],
): Promise<Array<LinkEndpoint & { readonly title: string }>> => {
  const calendarTitles = await findVisibleCalendarEventTitles(tx, endpoints);
  const fileTitles = await findVisibleFileTitles(tx, endpoints);
  return [...calendarTitles, ...fileTitles];
};
