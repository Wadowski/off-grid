// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const optionListStyle: CSSProperties = {
  display: "grid",
  gap: cssVar("space-1"),
  maxHeight: "16.25rem",
  overflowY: "auto",
  padding: cssVar("space-1"),
  boxSizing: "border-box",
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
};
