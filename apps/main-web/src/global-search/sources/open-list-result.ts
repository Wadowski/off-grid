// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toListPath } from "../../lists/to-list-path.js";
import type { SearchNavigation, SearchResultItem } from "../types.js";

export const openListResult = (item: SearchResultItem, navigation: SearchNavigation): void => {
  const { target } = item;
  if (target.kind === "list") {
    navigation.navigateTo(toListPath(target.listId));
  }
};
