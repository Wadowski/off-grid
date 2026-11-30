// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { browserOf } from "./browser-of.js";
import { joinDeviceLabel } from "./join-device-label.js";
import { systemOf } from "./system-of.js";

export const describeDevice = (userAgent: string | undefined): string | null => {
  if (userAgent === undefined) {
    return null;
  }
  return joinDeviceLabel(browserOf(userAgent), systemOf(userAgent));
};
