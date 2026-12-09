// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const pinnedNoteCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  padding: tokens.space[4],
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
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
  justifyContent: "space-between",
  color: cssVar("color-muted"),
};
