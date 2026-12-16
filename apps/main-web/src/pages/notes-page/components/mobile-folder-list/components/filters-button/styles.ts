// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const filtersButtonDotStyle: CSSProperties = {
  position: "absolute",
  top: 0,
  right: 0,
  width: "0.5rem",
  height: "0.5rem",
  borderRadius: tokens.radius.full,
  background: cssVar("color-accent"),
};
