// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteSummaryCardTileSize = "2rem";

export const noteSummaryCardItemStyle: CSSProperties = {
  position: "relative",
  listStyle: "none",
};

export const noteSummaryCardStyle = (selected: boolean): CSSProperties => ({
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

export const noteSummaryCardBodyStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[1],
  minWidth: 0,
};

export const noteSummaryCardTopRowStyle: CSSProperties = {
  minWidth: 0,
  paddingRight: "2.5rem",
};

export const noteSummaryCardExcerptStyle: CSSProperties = {
  display: "-webkit-box",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  color: cssVar("color-muted"),
};

export const noteSummaryCardMetaStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[1],
  minWidth: 0,
  color: cssVar("color-muted"),
};

export const noteSummaryCardTimeStyle: CSSProperties = {
  flexShrink: 0,
};

export const noteSummaryCardProgressStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const noteSummaryCardActionsStyle: CSSProperties = {
  position: "absolute",
  top: tokens.space[1],
  right: tokens.space[1],
};
