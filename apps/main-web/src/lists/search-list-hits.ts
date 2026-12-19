// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../api/web-api-client.js";

export const searchListHits = (query: string, limit: number, signal: AbortSignal) =>
  webListsClient.searchLists({ q: query, limit }, signal);
