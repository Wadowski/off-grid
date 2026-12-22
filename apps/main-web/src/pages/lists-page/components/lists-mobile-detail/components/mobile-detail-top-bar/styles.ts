// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileDetailTopBarStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr)",
  alignItems: "center",
  gap: tokens.space[2],
  padding: `${tokens.space[3]} ${tokens.space[4]} ${tokens.space[7]}`,
  background: cssVar("color-surface"),
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const mobileDetailBackStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifySelf: "start",
  gap: tokens.space[1],
  minHeight: "2.75rem",
  marginLeft: `calc(${tokens.space[2]} * -1)`,
  paddingRight: tokens.space[2],
  color: cssVar("color-primary"),
  fontWeight: cssVar("font-weight-medium"),
  textDecoration: "none",
};

export const mobileDetailTitleStyle: CSSProperties = {
  display: "block",
  minWidth: 0,
  textAlign: "center",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};
