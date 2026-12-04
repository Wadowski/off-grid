// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemState } from "./types.js";

export const listItemStateOf = (isEntering: boolean, isExiting: boolean): ListItemState => {
  if (isExiting) {
    return "leaving";
  }
  return isEntering ? "entering" : "present";
};
