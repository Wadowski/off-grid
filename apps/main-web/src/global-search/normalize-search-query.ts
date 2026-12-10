// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SEARCH_QUERY_MAX_LENGTH } from "./constants.js";

export const normalizeSearchQuery = (query: string): string =>
  query.trim().slice(0, SEARCH_QUERY_MAX_LENGTH).trim();
