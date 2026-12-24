// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

import { NOTES_CARD_GRID_TEMPLATE } from "../../../../../../constants.js";

export const folderNotesSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};

export const folderNotesListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  margin: 0,
  padding: 0,
};

export const folderNotesGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: NOTES_CARD_GRID_TEMPLATE,
  gap: tokens.space[3],
};
