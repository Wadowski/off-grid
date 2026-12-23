// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";

export const sharedSectionGroupsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
};

export const sharedSectionCompactEmptyStyle: CSSProperties = {
  paddingInline: tokens.space[2],
  color: cssVar("color-muted"),
};
