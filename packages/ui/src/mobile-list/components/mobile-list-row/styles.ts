// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListRowStyle: CSSProperties = {
  display: "block",
  minHeight: "4rem",
  padding: tokens.space[3],
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const mobileListRowTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const mobileListRowMetaStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
  paddingRight: `calc(2.75rem + ${tokens.space[1]} - ${tokens.space[3]})`,
};

export const mobileListRowDateStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-outline"),
};

export const mobileListRowChipsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
  marginTop: tokens.space[1],
};

export const mobileListRowTagStyle: CSSProperties = {
  padding: `0 ${tokens.space[2]}`,
  borderRadius: tokens.radius.sm,
  background: cssVar("color-surface-2"),
  color: cssVar("color-muted"),
};

export const mobileListRowSharedStyle: CSSProperties = {
  display: "inline-flex",
  color: cssVar("color-muted"),
};
