// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const ingredientsPageStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[8],
};

export const ingredientsEmptyStyle: CSSProperties = {
  display: "grid",
  alignContent: "center",
  minHeight: "24rem",
  background: cssVar("color-surface"),
  border: `1px solid ${cssVar("color-surface-2")}`,
  borderRadius: tokens.radius.lg,
};
