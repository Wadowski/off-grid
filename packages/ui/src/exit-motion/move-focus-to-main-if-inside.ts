// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const moveFocusToMainIfInside = (panel: HTMLElement): void => {
  if (panel.contains(document.activeElement)) {
    document.querySelector<HTMLElement>("main")?.focus();
  }
};
