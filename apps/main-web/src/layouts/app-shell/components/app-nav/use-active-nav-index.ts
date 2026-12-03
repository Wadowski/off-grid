// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { matchPath, useLocation } from "react-router-dom";
import type { AppNavItem } from "../../navigation.js";

// Returns the position of the item NavLink marks as active, or -1 when none is.
// It uses the same `end` rule as AppNav, so the indicator and aria-current agree.
export const useActiveNavIndex = (items: readonly AppNavItem[]): number => {
  const { pathname } = useLocation();

  return items.findIndex(
    (item) =>
      item.path !== undefined &&
      matchPath({ path: item.path, end: item.matchSubpaths !== true }, pathname) !== null,
  );
};
