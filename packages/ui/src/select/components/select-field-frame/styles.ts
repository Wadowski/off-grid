// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";

export const selectFieldFrameStyle: CSSProperties = {
  position: "relative",
  width: "100%",
  minWidth: 0,
};

export const selectFieldSwatchStyle = (swatch: string): CSSProperties => ({
  position: "absolute",
  insetInlineStart: cssVar("space-3"),
  top: "50%",
  transform: "translateY(-50%)",
  width: "1rem",
  height: "1rem",
  borderRadius: "9999px",
  backgroundColor: swatch,
  boxShadow: `0 0 0 2px ${cssVar("color-surface-2")}`,
  pointerEvents: "none",
});

export const selectFieldChevronStyle: CSSProperties = {
  position: "absolute",
  insetInlineEnd: cssVar("space-2"),
  top: "50%",
  transform: "translateY(-50%)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "1.75rem",
  height: "1.75rem",
  borderRadius: "9999px",
  background: cssVar("color-surface-2"),
  pointerEvents: "none",
};
