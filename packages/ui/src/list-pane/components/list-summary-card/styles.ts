// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";

export const listSummaryCardItemStyle: CSSProperties = {
  minWidth: 0,
};

export const listSummaryCardStyle = (selected: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "flex-start",
  gap: tokens.space[7],
  boxSizing: "border-box",
  minWidth: 0,
  padding: `${tokens.space[7]} ${tokens.space[8]}`,
  borderRadius: tokens.radius.lg,
  border: `1px solid ${selected ? cssVar("color-primary") : cssVar("color-line")}`,
  background: selected ? cssVar("color-accent-soft") : cssVar("color-surface"),
  color: cssVar("color-fg"),
  textDecoration: "none",
});

export const listSummaryCardBodyStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gap: tokens.space[1],
  minWidth: 0,
};

export const listSummaryCardTitleRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
  overflowWrap: "anywhere",
};

export const listSummaryCardMetaStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  columnGap: tokens.space[2],
  color: cssVar("color-muted"),
};

export const listSummaryCardProgressStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
};

export const listSummaryCardMutedStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-muted"),
};
