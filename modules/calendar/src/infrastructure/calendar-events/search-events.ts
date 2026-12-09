// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { EventSearchCriteria, EventSearchPage } from "../../types.js";
import { searchEventsBySearchOrder } from "./search-events-by-search-order.js";
import { searchEventsByStart } from "./search-events-by-start.js";

export const searchEvents = (
  tx: ModuleTransaction,
  criteria: EventSearchCriteria,
): Promise<EventSearchPage> =>
  criteria.order === "search"
    ? searchEventsBySearchOrder(tx, criteria)
    : searchEventsByStart(tx, criteria);
