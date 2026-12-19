// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mobileListItemActionsSlotStyle, mobileListItemFrameStyle } from "./styles.js";
import type { MobileListItemFrameProps } from "./types.js";

export const MobileListItemFrame = ({ actions, children }: MobileListItemFrameProps) => (
  <div style={mobileListItemFrameStyle}>
    {children}
    <div style={mobileListItemActionsSlotStyle}>{actions}</div>
  </div>
);
