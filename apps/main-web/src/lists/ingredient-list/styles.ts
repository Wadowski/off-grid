// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const ingredientListStyle: CSSProperties = {
  listStyle: "none",
  margin: 0,
  padding: 0,
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  borderRadius: tokens.radius.lg,
};

export const ingredientListItemStyle = (index: number): CSSProperties => ({
  minWidth: 0,
  borderTop: index === 0 ? "none" : `1px solid ${cssVar("color-surface-2")}`,
});

export const ingredientListFooterStyle: CSSProperties = {
  display: "flex",
  justifyContent: "center",
  paddingTop: tokens.space[3],
};
