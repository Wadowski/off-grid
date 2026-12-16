// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { searchEmptyStateIconSize, searchEmptyStatePadding } from "./styles.js";

export const SearchEmptyState = () => (
  <EmptyState
    testId="search-empty-state"
    titleTextId="shell.search.empty.title"
    hintTextId="shell.search.empty.body"
    hintVariant="body"
    iconName="search_off"
    iconTone="plain"
    iconSize={searchEmptyStateIconSize}
    padding={searchEmptyStatePadding}
  />
);
