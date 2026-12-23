// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SuggestionPicker } from "@offgrid/ui";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../constants.js";
import { LIST_ITEM_SUGGESTION_LABELS, LIST_ITEM_SUGGESTION_TEST_IDS } from "./constants.js";
import type { ListItemSuggestionsProps } from "./types.js";

export const ListItemSuggestions = ({ listType, ...picker }: ListItemSuggestionsProps) => (
  <SuggestionPicker
    {...picker}
    labels={LIST_ITEM_SUGGESTION_LABELS[listType]}
    testIds={LIST_ITEM_SUGGESTION_TEST_IDS}
    scrollMarginBottom={PHONE_TAB_BAR_HEIGHT}
  />
);
