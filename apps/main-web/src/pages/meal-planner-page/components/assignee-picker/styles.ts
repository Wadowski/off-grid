// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const fieldsetStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  minWidth: 0,
  margin: 0,
  padding: 0,
  border: "none",
};

export const legendStyle: CSSProperties = {
  padding: `0 0 ${tokens.space[1]}`,
};

export const hintStyle: CSSProperties = {
  color: cssVar("color-muted"),
};
