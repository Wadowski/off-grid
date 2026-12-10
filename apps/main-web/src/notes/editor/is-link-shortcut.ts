// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { KeyboardShortcutEvent } from "../types.js";

export const isLinkShortcut = (event: KeyboardShortcutEvent): boolean =>
  (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
