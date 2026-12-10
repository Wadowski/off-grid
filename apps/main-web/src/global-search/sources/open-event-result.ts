// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchNavigation, SearchResultItem } from "../types.js";

export const openEventResult = (item: SearchResultItem, navigation: SearchNavigation): void => {
  if (item.target.kind === "event") {
    navigation.openEvent(item.target.eventId);
  }
};
