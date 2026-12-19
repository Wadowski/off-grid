// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListPinnedCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
  padding: tokens.space[4],
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[1],
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const mobileListPinnedCardTitleStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const mobileListPinnedCardFooterStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  color: cssVar("color-muted"),
};

export const mobileListPinnedCardDateStyle: CSSProperties = {
  fontFamily: cssVar("font-family-mono"),
  color: cssVar("color-outline"),
};

export const mobileListPinnedCardSharedStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  color: cssVar("color-muted"),
};
