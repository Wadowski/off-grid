// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPickerControls, RawKeyDownEvent } from "../types.js";

export const handleMentionKeyDown = (
  event: RawKeyDownEvent,
  picker: MentionPickerControls,
): boolean => {
  if (event.key === "Escape" && picker.isOpen) {
    event.preventDefault();
    event.stopPropagation();
    picker.close();
    return true;
  }
  if (picker.itemCount === 0) {
    return false;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    picker.moveHighlight(event.key === "ArrowDown" ? 1 : -1);
    return true;
  }
  if (event.key === "Enter" || event.key === "Tab") {
    event.preventDefault();
    picker.pickHighlighted();
    return true;
  }
  return false;
};
