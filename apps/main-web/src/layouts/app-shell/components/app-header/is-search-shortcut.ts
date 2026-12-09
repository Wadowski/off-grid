// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const SEARCH_KEY = "k";

export const isSearchShortcut = (event: KeyboardEvent): boolean =>
  event.key.toLowerCase() === SEARCH_KEY &&
  event.metaKey !== event.ctrlKey &&
  !event.altKey &&
  !event.shiftKey;
