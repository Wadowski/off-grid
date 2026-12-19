// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListSearchHit, ListSearchPage } from "../../types.js";

export const toListSearchPage = (
  hits: readonly ListSearchHit[],
  limit: number,
): ListSearchPage => ({
  items: hits.slice(0, limit),
  hasMore: hits.length > limit,
});
