// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const filtersDialogStyle: CSSProperties = {
  border: "none",
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-surface"),
  display: "grid",
  gap: tokens.space[4],
  width: "min(37.5rem, 92vw)",
  padding: tokens.space[5],
};

export const filtersSheetStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
  padding: tokens.space[4],
};

export const filtersHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const filtersGroupStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  border: 0,
  margin: 0,
  padding: 0,
};

export const filtersNoteStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontSize: tokens.font.size["label-md"],
};

export const filtersActionsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
};

export const filtersLegendStyle: CSSProperties = {
  padding: 0,
  marginBottom: tokens.space[2],
};
