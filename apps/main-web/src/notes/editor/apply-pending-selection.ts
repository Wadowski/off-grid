// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MutableSelection } from "../types.js";

export const applyPendingSelection = (
  element: HTMLTextAreaElement | null,
  pending: MutableSelection,
): void => {
  if (element === null || pending.current === null) {
    return;
  }
  element.focus();
  element.setSelectionRange(pending.current.start, pending.current.end);
  pending.current = null;
};
