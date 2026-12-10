// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { searchEmptyStateStyle } from "./styles.js";

export const SearchEmptyState = () => (
  <div style={searchEmptyStateStyle} data-testid="search-empty-state">
    <MaterialIcon name="search_off" size="32px" color="currentColor" />
    <Text variant="subheading" textId="shell.search.empty.title" />
    <Text variant="body" textId="shell.search.empty.body" />
  </div>
);
