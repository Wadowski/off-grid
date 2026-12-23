// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealScreenHeaderStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  minWidth: 0,
};

export const mealScreenBackLinkStyle: CSSProperties = {
  display: "inline-flex",
  alignSelf: "flex-start",
  alignItems: "center",
  gap: tokens.space[1],
  minHeight: "1.5rem",
  color: cssVar("color-accent"),
  textDecoration: "none",
};

export const mealScreenTitleRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: tokens.space[2],
};

export const mealScreenTitleBlockStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  overflowWrap: "anywhere",
};

export const mealScreenTitleStyle: CSSProperties = {
  margin: 0,
};

export const mealScreenSubtitleStyle: CSSProperties = {
  color: cssVar("color-muted"),
};

export const mealScreenActionsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};
