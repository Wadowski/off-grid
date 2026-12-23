// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SuggestionKeyControls, SuggestionKeyDownEvent } from "./types.js";

export const handleSuggestionKeyDown = (
  event: SuggestionKeyDownEvent,
  controls: SuggestionKeyControls,
): boolean => {
  if (event.key === "Escape" && controls.isOpen) {
    event.preventDefault();
    event.stopPropagation();
    controls.dismiss();
    return true;
  }
  if (controls.activeIndex < 0) {
    return false;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    controls.moveHighlight(event.key === "ArrowDown" ? 1 : -1);
    return true;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    controls.pickHighlighted();
    return true;
  }
  return false;
};
