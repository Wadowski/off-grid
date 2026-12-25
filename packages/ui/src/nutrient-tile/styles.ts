// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const nutrientTileStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-1"),
  minWidth: 0,
  padding: `${cssVar("space-7")} ${cssVar("space-3")}`,
  borderRadius: cssVar("radius-lg"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  fontFamily: cssVar("font-family-base"),
};

export const nutrientTileTextStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontSize: cssVar("font-size-label-md"),
  lineHeight: cssVar("line-height-label-md"),
};

export const nutrientTileValueStyle: CSSProperties = {
  fontFamily: cssVar("font-family-heading"),
  fontSize: cssVar("font-size-headline-md"),
  lineHeight: cssVar("line-height-headline-md"),
  fontWeight: cssVar("font-weight-semibold"),
};
