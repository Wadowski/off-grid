// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const toastStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-3"),
  boxSizing: "border-box",
  width: "24rem",
  maxWidth: "calc(100vw - 2rem)",
  padding: `${cssVar("space-3")} ${cssVar("space-4")}`,
  color: cssVar("color-fg"),
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-surface-high")}`,
  borderRadius: cssVar("radius-lg"),
  boxShadow: cssVar("elevation-2"),
  pointerEvents: "auto",
};

export const toastBodyStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: "1 1 auto",
  minWidth: 0,
  gap: cssVar("space-1"),
};
