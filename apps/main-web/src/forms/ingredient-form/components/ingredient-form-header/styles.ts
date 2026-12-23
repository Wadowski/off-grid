// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const formHeaderStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[1],
  minWidth: 0,
};

export const formHeaderRowStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  width: "100%",
  overflowWrap: "anywhere",
};
