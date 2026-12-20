// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneEmpty } from "@offgrid/ui";
import { LISTS_LIST_EMPTY_COPY } from "./constants.js";
import type { ListsListEmptyProps } from "./types.js";

export const ListsListEmpty = ({ variant, onClearFilter }: ListsListEmptyProps) => (
  <ListPaneEmpty
    testId="lists-list-empty"
    {...LISTS_LIST_EMPTY_COPY[variant]}
    action={
      variant === "noMatch"
        ? {
            textId: "lists.list.clearFilter",
            testId: "lists-list-clear-filter",
            onClick: onClearFilter,
          }
        : undefined
    }
  />
);
