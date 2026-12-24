// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const listCardTileSize = "2rem";

export const listCardItemStyle: CSSProperties = {
  position: "relative",
  listStyle: "none",
};

export const listCardStyle = (selected: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "start",
  gap: tokens.space[3],
  boxSizing: "border-box",
  minWidth: 0,
  padding: tokens.space[3],
  borderRadius: tokens.radius.lg,
  border: `1px solid ${selected ? cssVar("color-primary") : cssVar("color-line")}`,
  background: selected ? cssVar("color-accent-soft") : cssVar("color-surface"),
  color: cssVar("color-fg"),
  textDecoration: "none",
});

export const listCardBodyStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[1],
  minWidth: 0,
};

export const listCardTitleRowStyle: CSSProperties = {
  minWidth: 0,
  paddingRight: "2.5rem",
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
  justifyContent: "space-between",
  gap: tokens.space[1],
  minWidth: 0,
  color: cssVar("color-muted"),
};

export const listCardTimeStyle: CSSProperties = {
  flexShrink: 0,
};

export const listCardProgressStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const listCardActionsStyle: CSSProperties = {
  position: "absolute",
  top: tokens.space[1],
  right: tokens.space[1],
};
