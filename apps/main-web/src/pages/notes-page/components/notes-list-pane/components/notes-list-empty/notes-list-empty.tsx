// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { notesListEmptyCopy } from "./constants.js";
import { notesListEmptyPadding } from "./styles.js";
import type { NotesListEmptyProps } from "./types.js";

export const NotesListEmpty = ({ variant, onClearFilter }: NotesListEmptyProps) => (
  <EmptyState
    testId="notes-list-empty"
    iconName={null}
    padding={notesListEmptyPadding}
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
