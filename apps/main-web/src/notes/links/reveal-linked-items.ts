// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_LINKS_HEADING_ID, NOTE_LINKS_SECTION_ID } from "./constants.js";

export const revealLinkedItems = (): void => {
  document.getElementById(NOTE_LINKS_SECTION_ID)?.scrollIntoView({ block: "start" });
  document.getElementById(NOTE_LINKS_HEADING_ID)?.focus();
};
