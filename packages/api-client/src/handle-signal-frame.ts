// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { parseSignalData } from "./parse-signal-data.js";
import type { NotificationStreamHandlers } from "./types.js";

export const handleSignalFrame = (data: string, handlers: NotificationStreamHandlers): void => {
  const signal = parseSignalData(data);
  if (signal !== undefined) {
    handlers.onSignal?.(signal);
  }
};
