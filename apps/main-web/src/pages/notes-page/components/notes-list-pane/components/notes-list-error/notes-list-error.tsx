// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneError } from "@offgrid/ui";
import { NOTES_LIST_ERROR_LABELS, NOTES_LIST_ERROR_TEST_IDS } from "./constants.js";
import type { NotesListErrorProps } from "./types.js";

export const NotesListError = ({ onRetry }: NotesListErrorProps) => (
  <ListPaneError
    labels={NOTES_LIST_ERROR_LABELS}
    testIds={NOTES_LIST_ERROR_TEST_IDS}
    onRetry={onRetry}
  />
);
