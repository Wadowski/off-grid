// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileDetailScreenStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  minWidth: 0,
  background: cssVar("color-bg"),
};

export const mobileDetailBodyStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
  alignContent: "start",
  minWidth: 0,
  padding: tokens.space[4],
};
