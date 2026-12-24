// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileDetailScreenStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  minWidth: 0,
  gridTemplateRows: "auto 1fr auto",
  minHeight: "100%",
  background: cssVar("color-bg"),
};

export const mobileDetailBodyStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
  alignContent: "start",
  minWidth: 0,
  padding: tokens.space[4],
};

export const mobileDetailMetaStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  columnGap: tokens.space[2],
  color: cssVar("color-muted"),
};

export const mobileDetailAddBarStyle: CSSProperties = {
  padding: `${tokens.space[8]} ${tokens.space[4]}`,
  borderTop: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
};
