// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "./types.js";

export const combineAsyncStatuses = (...statuses: readonly AsyncStatus[]): AsyncStatus => {
  if (statuses.includes("failed")) {
    return "failed";
  }
  if (statuses.includes("loading")) {
    return "loading";
  }
  return "ready";
};
