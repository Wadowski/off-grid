// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemMotion } from "@offgrid/ui";

export const NO_REMINDER_MOTION: ListItemMotion = {
  isEntering: false,
  isExiting: false,
  onEntered: () => undefined,
  onExited: () => undefined,
};
