// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { SuggestionPickerLabels } from "@offgrid/ui";

const SHARED_LABELS = {
  loading: "lists.items.suggestions.loading",
  resultCount: "lists.items.suggestions.count",
  useCount: "lists.items.suggestions.useCount",
  hints: [
    {
      keyTextIds: ["lists.items.suggestions.keyUp", "lists.items.suggestions.keyDown"],
      textId: "lists.items.suggestions.move",
    },
    {
      keyTextIds: ["lists.items.suggestions.keyEnter"],
      textId: "lists.items.suggestions.add",
    },
    {
      keyTextIds: ["lists.items.suggestions.keyEscape"],
      textId: "lists.items.suggestions.close",
    },
  ],
} as const;

export const LIST_ITEM_SUGGESTION_LABELS: Record<ListType, SuggestionPickerLabels> = {
  general: {
    ...SHARED_LABELS,
    heading: "lists.items.suggestions.headingGeneral",
    footerNote: "lists.items.suggestions.footerGeneral",
  },
  shopping: {
    ...SHARED_LABELS,
    heading: "lists.items.suggestions.headingShopping",
    footerNote: "lists.items.suggestions.footerShopping",
  },
};

export const LIST_ITEM_SUGGESTION_TEST_IDS = {
  picker: "list-item-suggestions",
  list: "list-item-suggestions-list",
} as const;
