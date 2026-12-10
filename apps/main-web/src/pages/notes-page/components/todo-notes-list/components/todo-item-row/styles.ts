// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const todoItemRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  minWidth: 0,
  minHeight: "2.75rem",
};

export const todoItemRowTextStyle: CSSProperties = {
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  paddingLeft: tokens.space[2],
};
