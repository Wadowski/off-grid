// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const labelStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  color: cssVar("color-muted"),
};

export const avatarsStyle: CSSProperties = {
  display: "inline-flex",
  flexWrap: "wrap",
  gap: "2px",
};
