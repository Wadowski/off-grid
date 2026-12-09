// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const sharedNoteRowStyle: CSSProperties = {
  display: "block",
  minHeight: "44px",
  padding: tokens.space[3],
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const sharedNoteRowTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const sharedNoteRowMetaStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const sharedNoteRowDateStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-outline"),
};
