// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteRowStyle: CSSProperties = {
  display: "block",
  minHeight: "4rem",
  padding: `${tokens.space[2]} ${tokens.space[4]}`,
  color: cssVar("color-fg"),
  textDecoration: "none",
};

export const noteRowTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const noteRowMetaStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};
