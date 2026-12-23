// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealCardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  borderRadius: cssVar("radius-lg"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
};

export const mealCardBodyStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  gap: tokens.space[2],
  padding: tokens.space[3],
};

export const mealCardLinkStyle: CSSProperties = {
  color: "inherit",
  textDecoration: "none",
};

export const mealCardInheritStyle: CSSProperties = {
  font: "inherit",
};

export const mealCardTitleStyle: CSSProperties = {
  fontSize: tokens.font.size["body-lg"],
  fontWeight: tokens.font.weight.semibold,
  overflowWrap: "anywhere",
};

export const mealCardMetaStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontSize: tokens.font.size["label-md"],
};

export const mealCardNutrientsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: tokens.space[1],
  margin: 0,
};

export const mealCardNutrientStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column-reverse",
};

export const mealCardAmountStyle: CSSProperties = {
  margin: 0,
  fontFamily: tokens.font.family.mono,
  fontWeight: tokens.font.weight.semibold,
};

export const mealCardActionStyle: CSSProperties = {
  display: "grid",
  marginTop: "auto",
};

export const mealCardActionLabelStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[2],
};
