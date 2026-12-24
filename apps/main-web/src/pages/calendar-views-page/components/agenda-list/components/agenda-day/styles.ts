// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const agendaDayStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: tokens.space[3],
  padding: `${tokens.space[3]} 0`,
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const agendaDayBadgeStyle = (today: boolean): CSSProperties => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: "3.25rem",
  height: "3.25rem",
  borderRadius: cssVar("radius-lg"),
  background: today ? cssVar("color-accent") : cssVar("color-surface-low"),
  color: today ? cssVar("color-accent-fg") : cssVar("color-fg"),
});

export const agendaDayEventsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  gap: tokens.space[1],
  minWidth: 0,
};

export const agendaDayHeadingStyle: CSSProperties = {
  margin: 0,
  color: cssVar("color-primary"),
};
