// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const todoNoteCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  minWidth: 0,
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
  borderRadius: tokens.radius.md,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-low"),
  color: cssVar("color-fg"),
};

export const todoNoteCardTopRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const todoNoteCardLabelStyle: CSSProperties = {
  minWidth: 0,
  overflow: "hidden",
  color: cssVar("color-muted"),
};

export const todoNoteCardTitleStyle: CSSProperties = {
  minWidth: 0,
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const todoNoteCardItemsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  margin: 0,
  padding: 0,
  listStyle: "none",
};

export const todoNoteCardProgressStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const todoNoteCardMetaStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[1],
  minWidth: 0,
};
