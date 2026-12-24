// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const summaryValueStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: tokens.space[2],
  padding: `${tokens.space[1]} 0`,
};

export const summaryTermStyle: CSSProperties = {
  color: cssVar("color-muted"),
};

export const summaryDescriptionStyle: CSSProperties = {
  margin: 0,
  textAlign: "right",
};
