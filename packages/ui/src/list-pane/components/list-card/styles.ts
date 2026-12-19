// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const listCardStyle = (selected: boolean): CSSProperties => ({
  position: "relative",
  display: "grid",
  gap: tokens.space[1],
  boxSizing: "border-box",
  minWidth: 0,
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  paddingLeft: selected ? tokens.space[4] : tokens.space[3],
  borderRadius: tokens.radius.md,
  border: `1px solid ${selected ? cssVar("color-accent") : cssVar("color-line")}`,
  background: selected ? cssVar("color-surface-high") : cssVar("color-surface-low"),
  color: cssVar("color-fg"),
  textDecoration: "none",
});

export const listCardAccentStyle: CSSProperties = {
  position: "absolute",
  left: 0,
  top: 0,
  bottom: 0,
  width: "3px",
  borderRadius: tokens.radius.sm,
  background: cssVar("color-accent"),
};

export const listCardTopRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const listCardLabelStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
  minWidth: 0,
  overflow: "hidden",
  color: cssVar("color-muted"),
};

export const listCardTimeStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-muted"),
};

export const listCardExcerptStyle: CSSProperties = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  color: cssVar("color-muted"),
};

export const listCardMetaStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[1],
  minWidth: 0,
};

export const listCardProgressStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const listCardItemStyle: CSSProperties = {
  position: "relative",
};

export const listCardActionsStyle: CSSProperties = {
  position: "absolute",
  top: tokens.space[1],
  right: tokens.space[1],
};
