// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const addToPlanDialogStyle: CSSProperties = {
  border: "none",
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  display: "grid",
  gap: tokens.space[4],
  width: "min(28rem, 92vw)",
  padding: tokens.space[5],
};

export const addToPlanSheetStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
  padding: tokens.space[4],
};

export const addToPlanMealStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  padding: tokens.space[3],
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface-low"),
};

export const addToPlanGroupStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  border: 0,
  margin: 0,
  padding: 0,
};

export const addToPlanFieldsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: tokens.space[3],
};

export const addToPlanActionsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
};

export const addToPlanLegendStyle: CSSProperties = {
  padding: 0,
  marginBottom: tokens.space[2],
};
