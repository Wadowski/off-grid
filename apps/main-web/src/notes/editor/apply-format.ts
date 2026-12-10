// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_FORMAT_MARKERS } from "../constants.js";
import type { NoteFormat, TextEdit } from "../types.js";
import { insertLinkTemplate } from "./insert-link-template.js";
import { toggleLinePrefix } from "./toggle-line-prefix.js";
import { wrapInCodeFence } from "./wrap-in-code-fence.js";
import { wrapSelection } from "./wrap-selection.js";

export const applyFormat = (edit: TextEdit, format: NoteFormat): TextEdit => {
  switch (format) {
    case "bold":
      return wrapSelection(edit, NOTE_FORMAT_MARKERS.bold);
    case "italic":
      return wrapSelection(edit, NOTE_FORMAT_MARKERS.italic);
    case "heading":
      return toggleLinePrefix(edit, NOTE_FORMAT_MARKERS.heading);
    case "taskList":
      return toggleLinePrefix(edit, NOTE_FORMAT_MARKERS.taskList);
    case "codeBlock":
      return wrapInCodeFence(edit);
    case "link":
      return insertLinkTemplate(edit);
  }
};
