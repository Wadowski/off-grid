// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LINKABLE_EVENTS_PAGE_SIZE } from "./constants.js";
import { searchLinkableEvents } from "./files-api.js";

export const fetchLinkableEventsPage = (query: string, cursor: string | null) =>
  searchLinkableEvents({
    query,
    limit: LINKABLE_EVENTS_PAGE_SIZE,
    ...(cursor === null ? {} : { cursor }),
  });
