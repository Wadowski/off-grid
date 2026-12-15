// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteRowStyle: CSSProperties = {
  display: "block",
  minHeight: "4rem",
  padding: tokens.space[3],
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const noteRowTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const noteRowMetaStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
  paddingRight: `calc(2.75rem + ${tokens.space[1]} - ${tokens.space[3]})`,
};

export const noteRowDateStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-outline"),
};

export const noteRowChipsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
  marginTop: tokens.space[1],
};

export const noteRowTagStyle: CSSProperties = {
  padding: `0 ${tokens.space[2]}`,
  borderRadius: tokens.radius.sm,
  background: cssVar("color-surface-2"),
  color: cssVar("color-muted"),
};

export const noteRowSharedStyle: CSSProperties = {
  display: "inline-flex",
  color: cssVar("color-muted"),
};
