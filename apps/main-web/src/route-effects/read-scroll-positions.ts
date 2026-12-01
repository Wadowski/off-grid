// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { scrollPositionsSchema, scrollPositionsStorageKey } from "./constants.js";

export const readScrollPositions = (): Record<string, number> => {
  try {
    const stored = window.sessionStorage.getItem(scrollPositionsStorageKey);
    const parsed = scrollPositionsSchema.safeParse(JSON.parse(stored ?? "{}"));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
};
