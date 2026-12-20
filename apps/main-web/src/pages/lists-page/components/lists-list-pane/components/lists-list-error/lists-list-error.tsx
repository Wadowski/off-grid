// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneError } from "@offgrid/ui";
import { LISTS_LIST_ERROR_LABELS, LISTS_LIST_ERROR_TEST_IDS } from "./constants.js";
import type { ListsListErrorProps } from "./types.js";

export const ListsListError = ({ onRetry }: ListsListErrorProps) => (
  <ListPaneError
    labels={LISTS_LIST_ERROR_LABELS}
    testIds={LISTS_LIST_ERROR_TEST_IDS}
    onRetry={onRetry}
  />
);
