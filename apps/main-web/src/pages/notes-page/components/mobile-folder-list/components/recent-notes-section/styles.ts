// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

import { NOTES_CARD_GRID_TEMPLATE } from "../../../../../../constants.js";

export const recentNotesSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};

export const recentNotesListStyle: CSSProperties = {
  display: "grid",
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[1],
  overflow: "hidden",
};

export const recentNotesSeparatorStyle: CSSProperties = {
  height: "1px",
  margin: `0 ${tokens.space[3]}`,
  background: cssVar("color-surface-high"),
};

export const recentNotesGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: NOTES_CARD_GRID_TEMPLATE,
  gap: tokens.space[3],
};
