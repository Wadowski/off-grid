// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_FORMAT_MARKERS } from "../constants.js";
import type { TextEdit } from "../types.js";

export const insertLinkTemplate = (edit: TextEdit): TextEdit => {
  const { text, selectionStart: start, selectionEnd: end } = edit;
  const selected = text.slice(start, end);
  const label = selected === "" ? NOTE_FORMAT_MARKERS.linkTemplateLabel : selected;
  const link = `[${label}](${NOTE_FORMAT_MARKERS.linkTemplateUrl})`;
  const urlStart = start + link.length - NOTE_FORMAT_MARKERS.linkTemplateUrl.length - 1;
  return {
    text: text.slice(0, start) + link + text.slice(end),
    selectionStart: urlStart,
    selectionEnd: urlStart + NOTE_FORMAT_MARKERS.linkTemplateUrl.length,
  };
};
