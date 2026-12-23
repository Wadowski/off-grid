// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { phoneActionBarStyle } from "./styles.js";
import type { PhoneActionBarProps } from "./types.js";

export const PhoneActionBar = ({ children }: PhoneActionBarProps) => (
  <div className="og-phone-action-bar" style={phoneActionBarStyle} data-testid="phone-action-bar">
    {children}
  </div>
);
