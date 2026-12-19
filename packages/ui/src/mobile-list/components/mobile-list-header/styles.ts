// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListHeaderStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[3],
  minWidth: 0,
};

export const mobileListBackRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  width: "100%",
  minWidth: 0,
};

export const mobileListActionsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
};

export const mobileListBackStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  minHeight: "2.75rem",
  marginLeft: `calc(${tokens.space[2]} * -1)`,
  paddingRight: tokens.space[2],
  color: cssVar("color-accent"),
  textDecoration: "none",
};

export const mobileListTitleStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};
