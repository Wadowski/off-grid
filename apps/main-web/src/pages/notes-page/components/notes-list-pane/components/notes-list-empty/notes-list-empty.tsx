// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { notesListEmptyStyle } from "./styles.js";
import type { NotesListEmptyProps } from "./types.js";

export const NotesListEmpty = ({ variant, onClearFilter }: NotesListEmptyProps) => (
  <div style={notesListEmptyStyle} data-testid="notes-list-empty">
    {variant === "collection" ? (
      <>
        <Text variant="subheading" textId="notes.list.empty" />
        <Text variant="caption" textId="notes.list.emptyHint" />
      </>
    ) : null}
    {variant === "todo" ? (
      <>
        <Text variant="subheading" textId="notes.todo.emptyTitle" />
        <Text variant="caption" textId="notes.todo.emptyBody" />
      </>
    ) : null}
    {variant === "noMatch" ? (
      <>
        <Text variant="subheading" textId="notes.list.noMatch" />
        <Button
          type="button"
          variant="secondary"
          onClick={onClearFilter}
          data-testid="notes-list-clear-filter"
        >
          <Text variant="action" textId="notes.list.clearFilter" />
        </Button>
      </>
    ) : null}
  </div>
);
