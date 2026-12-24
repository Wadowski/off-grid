// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneNewButton } from "@offgrid/ui";
import type { NewNoteButtonProps } from "./types.js";

export const NewNoteButton = ({ composing, onCompose }: NewNoteButtonProps) => (
  <ListPaneNewButton
    composing={composing}
    onClick={onCompose}
    labelTextId="notes.list.newNote"
    testId="notes-list-new-note"
    fullWidth={false}
  />
);
