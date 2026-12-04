// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemMotion } from "../list-item/types.js";

export const NO_ROW_MOTION: ListItemMotion = {
  isEntering: false,
  isExiting: false,
  onEntered: () => undefined,
  onExited: () => undefined,
};
