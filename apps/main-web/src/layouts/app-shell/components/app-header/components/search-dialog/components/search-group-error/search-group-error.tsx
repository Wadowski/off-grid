// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { SEARCH_ERROR_TEXT_IDS } from "../../../../../../../../global-search/constants.js";
import { searchGroupErrorStyle } from "./styles.js";
import type { SearchGroupErrorProps } from "./types.js";

export const SearchGroupError = ({ sourceId, onRetry }: SearchGroupErrorProps) => (
  <div style={searchGroupErrorStyle} role="alert" data-testid="search-group-error">
    <Text variant="error" textId={SEARCH_ERROR_TEXT_IDS[sourceId]} />
    <Button variant="secondary" size="small" onClick={onRetry} data-testid="search-group-retry">
      <Text variant="action" element="span" textId="shell.search.error.retry" />
    </Button>
  </div>
);
