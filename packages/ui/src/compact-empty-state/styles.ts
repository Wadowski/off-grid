// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";

export const compactEmptyStateStyle: CSSProperties = {
  padding: `${tokens.space[1]} ${tokens.space[2]}`,
  color: cssVar("color-muted"),
};
