// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RouteGroupPrefetchLoader } from "../types.js";

const startedGroupLoads = new Set<RouteGroupPrefetchLoader>();

export const prefetchRoute = (loadGroup: RouteGroupPrefetchLoader): void => {
  if (startedGroupLoads.has(loadGroup)) {
    return;
  }
  startedGroupLoads.add(loadGroup);
  loadGroup().catch(() => {
    startedGroupLoads.delete(loadGroup);
  });
};
