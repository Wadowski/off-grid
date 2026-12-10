// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const todoNotesListStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[3],
  minHeight: 0,
  overflowY: "auto",
};

export const todoNotesListHeaderStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
};

export const todoNotesListCardsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  margin: 0,
  padding: 0,
  listStyle: "none",
};

export const todoNotesListErrorStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[2],
};
