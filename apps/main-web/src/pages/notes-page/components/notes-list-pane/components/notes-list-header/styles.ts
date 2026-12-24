// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const notesListHeaderStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[3],
};

export const notesListHeaderTitleRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const notesListHeaderTitleStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  minWidth: 0,
  color: cssVar("color-fg"),
};

export const notesListHeaderToolsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
};

export const notesListHeaderFilterStyle: CSSProperties = {
  flex: "1 1 8rem",
  minWidth: 0,
};
