// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const sharedItemRowStyle: CSSProperties = {
  display: "block",
  minHeight: "44px",
  padding: tokens.space[3],
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const sharedItemRowTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const sharedItemRowMetaStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const sharedItemRowDateStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-outline"),
};
