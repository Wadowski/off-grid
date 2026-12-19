// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";

const SHARER_DOT_SIZE = "8px";

export const sharerGroupStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const sharerHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
};

export const sharerDotStyle = (index: number): CSSProperties => ({
  flexShrink: 0,
  width: SHARER_DOT_SIZE,
  height: SHARER_DOT_SIZE,
  borderRadius: "50%",
  background: index % 2 === 0 ? cssVar("color-primary") : cssVar("color-secondary"),
});

export const sharerNoteListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  margin: 0,
  paddingLeft: tokens.space[4],
  paddingTop: 0,
  paddingBottom: 0,
  paddingRight: 0,
  listStyle: "none",
  borderLeft: `1px solid ${cssVar("color-line")}`,
  minWidth: 0,
};
