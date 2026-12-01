// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { scrollPositionsStorageKey } from "./constants.js";
import { readScrollPositions } from "./read-scroll-positions.js";

export const saveScrollOf = (locationKey: string, scrollY: number): void => {
  try {
    const positions = { ...readScrollPositions(), [locationKey]: scrollY };
    window.sessionStorage.setItem(scrollPositionsStorageKey, JSON.stringify(positions));
  } catch {
    return;
  }
};
