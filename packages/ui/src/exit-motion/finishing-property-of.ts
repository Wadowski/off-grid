// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const finishingPropertyOf = (element: HTMLElement): string =>
  element.classList.contains("og-dialog-sheet") ? "transform" : "opacity";
