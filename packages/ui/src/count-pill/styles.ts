// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const countPillStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: cssVar("space-6"),
  padding: `0 ${cssVar("space-2")}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-surface-high"),
  color: cssVar("color-fg"),
  fontFamily: cssVar("font-family-mono"),
  fontWeight: cssVar("font-weight-medium"),
};

export const selectedCountPillStyle: CSSProperties = {
  ...countPillStyle,
  color: cssVar("color-accent-fg"),
};
