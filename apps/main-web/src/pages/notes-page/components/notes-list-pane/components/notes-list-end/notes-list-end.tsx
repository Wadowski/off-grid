// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneEnd } from "@offgrid/ui";
import { NOTES_LIST_END_LABELS, NOTES_LIST_END_TEST_IDS } from "./constants.js";
import type { NotesListEndProps } from "./types.js";

export const NotesListEnd = (props: NotesListEndProps) => (
  <ListPaneEnd {...props} labels={NOTES_LIST_END_LABELS} testIds={NOTES_LIST_END_TEST_IDS} />
);
