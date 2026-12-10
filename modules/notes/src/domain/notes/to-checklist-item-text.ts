// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_TODO_TEXT_MAX_LENGTH } from "@offgrid/contracts";
import { CHECKLIST_ITEM_PATTERN } from "../../constants.js";

export const toChecklistItemText = (line: string): string =>
  line.replace(CHECKLIST_ITEM_PATTERN, "").trim().slice(0, NOTE_TODO_TEXT_MAX_LENGTH);
