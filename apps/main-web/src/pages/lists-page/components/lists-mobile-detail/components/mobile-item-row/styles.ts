// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileItemRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minHeight: "3rem",
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
};

export const mobileItemTextStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
};

export const mobileItemDoneTextStyle: CSSProperties = {
  textDecoration: "line-through",
  color: cssVar("color-muted"),
};
