// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { MAX_BAR_HEIGHT_REM } from "../constants.js";
import { cssVar } from "../css-var.js";
import type { DayBarChartSize } from "./types.js";

export const dayBarChartStyle: CSSProperties = {
  display: "grid",
  gridAutoFlow: "column",
  gridAutoColumns: "minmax(0, 1fr)",
  alignItems: "end",
};

export const dayBarButtonStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: cssVar("space-1"),
  minWidth: 0,
  padding: 0,
  borderWidth: 0,
  background: "none",
  color: cssVar("color-fg"),
  fontFamily: cssVar("font-family-base"),
  fontSize: cssVar("font-size-label-sm"),
  lineHeight: cssVar("line-height-label-sm"),
  cursor: "pointer",
};

export const dayBarLabelStyle: CSSProperties = {
  order: 1,
};

export const dayBarValueStyle: CSSProperties = {
  order: -1,
  fontFamily: cssVar("font-family-mono"),
  color: cssVar("color-muted"),
};

const stripes = `repeating-linear-gradient(45deg, ${cssVar("color-accent")} 0 4px, ${cssVar("color-accent-soft")} 4px 8px)`;

export const dayBarStyle = (
  size: DayBarChartSize,
  ratio: number,
  striped: boolean,
): CSSProperties => ({
  width: "60%",
  maxWidth: "3rem",
  minHeight: "2px",
  height: `${MAX_BAR_HEIGHT_REM[size] * ratio}rem`,
  borderRadius: `${cssVar("radius-md")} ${cssVar("radius-md")} 0 0`,
  background: striped ? stripes : cssVar("color-accent"),
  ...(ratio === 0 ? { background: cssVar("color-line") } : {}),
});
