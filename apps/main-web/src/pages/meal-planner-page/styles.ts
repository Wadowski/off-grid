// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const plannerPageStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[5],
};

export const plannerHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
  flexWrap: "wrap",
};

export const plannerNavStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};

export const plannerWeekGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(7rem, auto) repeat(7, minmax(0, 1fr))",
  gap: tokens.space[2],
  alignItems: "stretch",
};

export const plannerDayStackStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
};

export const plannerDayHeadingStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  padding: tokens.space[3],
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  boxShadow: cssVar("elevation-1"),
  textAlign: "center",
};

export const plannerDayHeadingTodayStyle: CSSProperties = {
  ...plannerDayHeadingStyle,
  background: cssVar("color-accent-soft"),
};

export const plannerRowLabelStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  padding: tokens.space[3],
  color: cssVar("color-muted"),
  fontSize: tokens.font.size["label-md"],
  fontWeight: tokens.font.weight.semibold,
  textTransform: "uppercase",
  letterSpacing: tokens.font.letterSpacing["label-md"],
};

export const plannerCellStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[2],
  minHeight: "6rem",
  padding: tokens.space[2],
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-low"),
};

export const plannerSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  padding: tokens.space[4],
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  boxShadow: cssVar("elevation-1"),
};

export const plannerSectionTitleStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontSize: tokens.font.size["label-md"],
  fontWeight: tokens.font.weight.semibold,
  textTransform: "uppercase",
  letterSpacing: tokens.font.letterSpacing["label-md"],
};

export const plannerMealCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  padding: tokens.space[2],
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  boxShadow: cssVar("elevation-1"),
  listStyle: "none",
};

export const plannerMealTitleStyle: CSSProperties = {
  fontSize: tokens.font.size["body-lg"],
  fontWeight: tokens.font.weight.semibold,
  lineHeight: tokens.font.lineHeight["body-lg"],
};

export const plannerMealMetaStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontSize: tokens.font.size["label-md"],
  lineHeight: tokens.font.lineHeight["label-md"],
};

export const plannerMealActionsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[1],
};

export const plannerWarningStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  padding: `${tokens.space[1]} ${tokens.space[2]}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-accent-soft"),
  color: cssVar("color-warn"),
  fontSize: tokens.font.size["label-md"],
};

export const plannerAddRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
};

export const plannerSelectStyle: CSSProperties = {
  minWidth: 0,
  flex: 1,
  padding: `${tokens.space[1]} ${tokens.space[2]}`,
  borderRadius: cssVar("radius-sm"),
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  fontSize: tokens.font.size["body-sm"],
};

export const plannerDateInputStyle: CSSProperties = {
  ...plannerSelectStyle,
  flex: "0 0 auto",
};

export const plannerTitleBlockStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
};

export const plannerWeekStripStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
  gap: tokens.space[1],
};

export const plannerDayChipStyle: CSSProperties = {
  display: "grid",
  justifyItems: "center",
  gap: tokens.space[1],
  padding: `${tokens.space[2]} 0`,
  borderRadius: cssVar("radius-md"),
  border: "none",
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  cursor: "pointer",
};

export const plannerDayChipSelectedStyle: CSSProperties = {
  ...plannerDayChipStyle,
  background: cssVar("color-accent"),
  color: cssVar("color-accent-fg"),
};

export const plannerTodayBadgeStyle: CSSProperties = {
  padding: `0 ${tokens.space[2]}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-dark-chip"),
  color: cssVar("color-dark-chip-fg"),
  fontSize: tokens.font.size["label-sm"],
  fontWeight: tokens.font.weight.semibold,
  textTransform: "uppercase",
};

export const plannerStatusChipStyle: CSSProperties = {
  justifySelf: "start",
  padding: `0 ${tokens.space[2]}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-accent-soft"),
  color: cssVar("color-primary"),
  fontSize: tokens.font.size["label-md"],
};
