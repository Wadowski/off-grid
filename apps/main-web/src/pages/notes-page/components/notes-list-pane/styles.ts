// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const notesPaneStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[3],
  boxSizing: "border-box",
  minWidth: 0,
  minHeight: "20rem",
  maxHeight: "100%",
  overflowY: "auto",
  padding: tokens.space[4],
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
};

export const notesListCardsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  margin: 0,
  padding: 0,
  listStyle: "none",
};

export const notesListEndStyle: CSSProperties = {
  display: "grid",
  justifyItems: "center",
  gap: tokens.space[2],
  minHeight: tokens.space[4],
};
