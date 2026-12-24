// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import type { SegmentedControlSize } from "./types.js";

export const segmentedControlStyle = (
  size: SegmentedControlSize,
  selectedIndex: number,
  count: number,
): CSSProperties =>
  ({
    position: "relative",
    display: size === "default" || size === "tall" ? "flex" : "inline-flex",
    padding: cssVar("space-1"),
    gap: cssVar("space-1"),
    borderRadius: cssVar("radius-full"),
    background: cssVar("color-surface-high"),
    "--og-segment-index": selectedIndex,
    "--og-segment-count": count,
  }) as CSSProperties;

export const segmentedOptionBaseStyle: CSSProperties = {
  position: "relative",
  flex: "1 1 0",
  minWidth: 0,
  padding: `${cssVar("space-2")} ${cssVar("space-3")}`,
  borderWidth: 0,
  borderRadius: cssVar("radius-full"),
  background: "transparent",
  color: cssVar("color-fg"),
  fontFamily: cssVar("font-family-base"),
  fontSize: cssVar("font-size-body-md"),
  lineHeight: cssVar("line-height-body-md"),
  letterSpacing: cssVar("letter-spacing-body-md"),
  fontWeight: cssVar("font-weight-medium"),
  cursor: "pointer",
  whiteSpace: "nowrap",
};

export const segmentedOptionCompactStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flex: "0 0 auto",
  width: "1.5rem",
  height: "1.5rem",
  padding: 0,
};

export const segmentedOptionTouchStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flex: "0 0 auto",
  minWidth: "2.75rem",
  minHeight: "2.75rem",
  width: "2.75rem",
  height: "2.75rem",
  padding: 0,
};

export const segmentedOptionTallStyle: CSSProperties = {
  minHeight: "2.75rem",
};

export const segmentedOptionSelectedStyle: CSSProperties = {
  color: cssVar("color-accent-fg"),
};
