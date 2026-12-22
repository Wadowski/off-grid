// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../css-var.js";
import { tokens } from "../../tokens.js";

export const foldersHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: tokens.space[2],
  padding: `0 ${tokens.space[1]}`,
};

export const foldersHeaderTitleStyle: CSSProperties = {
  fontSize: cssVar("font-size-headline-xl"),
  lineHeight: cssVar("line-height-headline-xl"),
  letterSpacing: cssVar("letter-spacing-headline-xl"),
  fontWeight: cssVar("font-weight-semibold"),
};

export const foldersHeaderCountStyle: CSSProperties = {
  fontFamily: cssVar("font-family-mono"),
  fontWeight: cssVar("font-weight-medium"),
  color: cssVar("color-muted"),
};
