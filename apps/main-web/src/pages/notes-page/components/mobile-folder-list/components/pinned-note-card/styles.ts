// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const pinnedNoteCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
  padding: tokens.space[4],
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: tokens.elevation[1],
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const pinnedNoteCardTitleStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const pinnedNoteCardFooterStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  color: cssVar("color-muted"),
};

export const pinnedNoteCardDateStyle: CSSProperties = {
  fontFamily: cssVar("font-family-mono"),
  color: cssVar("color-outline"),
};

export const pinnedNoteCardSharedStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  color: cssVar("color-muted"),
};
