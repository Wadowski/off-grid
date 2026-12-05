// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { findFocusTargetPastItem } from "./find-focus-target-past-item.js";

export const rescueFocusWhenLost = (item: HTMLElement): (() => void) => {
  const target = findFocusTargetPastItem(item);
  const rescue = (): void => {
    window.setTimeout(() => {
      const active = document.activeElement;
      if (active !== null && active !== document.body) {
        return;
      }
      if (target !== null && target.isConnected) {
        target.focus();
        return;
      }
      document.querySelector<HTMLElement>("main")?.focus();
    }, 0);
  };
  document.addEventListener("focusout", rescue);
  return () => document.removeEventListener("focusout", rescue);
};
