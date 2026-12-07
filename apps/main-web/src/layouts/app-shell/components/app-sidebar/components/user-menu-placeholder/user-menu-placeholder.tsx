// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { userMenuPlaceholderMetaStyle, userMenuPlaceholderStyle } from "./styles.js";

export const UserMenuPlaceholder = () => (
  <div style={userMenuPlaceholderStyle} data-testid="user-menu-placeholder">
    <Skeleton variant="circle" width="2rem" height="2rem" />
    <div style={userMenuPlaceholderMetaStyle}>
      <Skeleton variant="line" width="60%" />
      <Skeleton variant="line" width="30%" />
    </div>
  </div>
);
