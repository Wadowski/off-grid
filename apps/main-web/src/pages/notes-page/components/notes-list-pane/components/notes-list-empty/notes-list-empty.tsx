// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneEmpty } from "@offgrid/ui";
import { notesListEmptyCopy } from "./constants.js";
import type { NotesListEmptyProps } from "./types.js";

export const NotesListEmpty = ({ variant, onClearFilter }: NotesListEmptyProps) => (
  <ListPaneEmpty
    testId="notes-list-empty"
    {...notesListEmptyCopy[variant]}
    action={
      variant === "noMatch"
        ? {
            textId: "notes.list.clearFilter",
            testId: "notes-list-clear-filter",
            onClick: onClearFilter,
          }
        : undefined
    }
  />
);
