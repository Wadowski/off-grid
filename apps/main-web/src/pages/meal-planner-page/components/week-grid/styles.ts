// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const weekScrollStyle: CSSProperties = {
  width: 0,
  minWidth: "100%",
  overflowX: "auto",
};

export const weekGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "6rem repeat(7, minmax(6rem, 1fr))",
  gridTemplateRows: "auto repeat(4, minmax(8.5rem, auto))",
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  borderRadius: cssVar("radius-lg"),
  minWidth: "fit-content",
};

export const rowHeaderStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  padding: `${tokens.space[7]} ${tokens.space[8]}`,
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
};

export const rowLabelStyle: CSSProperties = {
  fontWeight: tokens.font.weight.semibold,
};

export const rowTimeStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontFamily: tokens.font.family.mono,
};

export const rowStyle: CSSProperties = {
  display: "contents",
};
