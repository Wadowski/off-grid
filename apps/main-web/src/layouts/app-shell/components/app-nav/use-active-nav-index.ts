// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { matchPath, useLocation } from "react-router-dom";
import type { AppNavItem } from "../../navigation.js";

export const useActiveNavIndex = (items: readonly AppNavItem[]): number => {
  const { pathname } = useLocation();

  return items.findIndex(
    (item) =>
      item.path !== undefined &&
      matchPath({ path: item.path, end: item.matchSubpaths !== true }, pathname) !== null,
  );
};
