// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const loadingGridCardStyle: CSSProperties = {
  overflow: "hidden",
  minWidth: 0,
  borderRadius: cssVar("radius-lg"),
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
};

export const loadingGridCardBodyStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  padding: tokens.space[3],
};
