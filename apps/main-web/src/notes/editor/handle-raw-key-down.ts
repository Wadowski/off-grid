// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isLinkShortcut } from "./is-link-shortcut.js";
import type { RawKeyDownEvent, RawKeyDownOptions } from "../types.js";

export const handleRawKeyDown = (event: RawKeyDownEvent, options: RawKeyDownOptions): void => {
  if (options.readOnly || !isLinkShortcut(event)) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  options.insertLink();
};
