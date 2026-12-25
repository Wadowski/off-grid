// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const rowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minHeight: "2.75rem",
  padding: `0 ${tokens.space[8]}`,
  borderRadius: cssVar("radius-md"),
};

export const checkedRowStyle: CSSProperties = {
  ...rowStyle,
  background: cssVar("color-accent-soft"),
};

export const memberStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
};

export const nameStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
  overflowWrap: "anywhere",
};

export const servingsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
  color: cssVar("color-muted"),
};

export const servingsInputStyle: CSSProperties = {
  width: "4.5rem",
};
