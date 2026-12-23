// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const plannerDialogStyle: CSSProperties = {
  border: "none",
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  width: "min(27.5rem, 92vw)",
  padding: tokens.space[5],
};

export const plannerDialogBodyStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[3],
  color: cssVar("color-fg"),
};

export const plannerSheetBodyStyle: CSSProperties = {
  ...plannerDialogBodyStyle,
  overflowY: "auto",
  padding: `0 ${tokens.space[4]} ${tokens.space[4]}`,
};

export const plannerDialogActionsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
};
