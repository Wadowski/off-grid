// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const cardStyle: CSSProperties = {
  padding: cssVar("space-6"),
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  boxShadow: cssVar("elevation-2"),
};

export const outlinedCardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-8"),
  minWidth: 0,
  padding: cssVar("space-4"),
  borderRadius: cssVar("radius-lg"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
};
