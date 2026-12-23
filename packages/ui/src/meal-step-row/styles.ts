// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const mealStepRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: cssVar("space-8"),
};

export const mealStepNumberStyle: CSSProperties = {
  display: "flex",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
  width: "1.5rem",
  height: "1.5rem",
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-accent-soft"),
  color: cssVar("color-primary"),
  fontFamily: cssVar("font-family-base"),
  fontSize: cssVar("font-size-label-md"),
  fontWeight: cssVar("font-weight-semibold"),
};

export const mealStepBodyStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: cssVar("space-1"),
  minWidth: 0,
};

export const mealStepPrepStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: cssVar("space-1"),
  padding: `0 ${cssVar("space-2")}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-surface-high"),
  color: cssVar("color-warn"),
};
