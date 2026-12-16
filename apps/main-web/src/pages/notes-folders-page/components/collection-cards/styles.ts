// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

import { NOTES_CARD_GRID_TEMPLATE } from "../../../../constants.js";

export const collectionCardTileSize = "2rem";

export const collectionCardsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: NOTES_CARD_GRID_TEMPLATE,
  gap: tokens.space[3],
};

export const collectionCardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minHeight: "5.5rem",
  padding: tokens.space[3],
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[1],
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const collectionCardTopStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};
