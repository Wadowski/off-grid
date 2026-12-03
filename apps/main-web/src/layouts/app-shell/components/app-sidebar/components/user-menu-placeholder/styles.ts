// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { userMenuLinkStyle } from "../../../user-menu/styles.js";

export const userMenuPlaceholderStyle: CSSProperties = {
  ...userMenuLinkStyle,
  cursor: "default",
};

export const userMenuPlaceholderMetaStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gap: tokens.space[1],
};
