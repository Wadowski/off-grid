// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteMetaLineStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
  color: cssVar("color-muted"),
};

export const noteMetaDotStyle: CSSProperties = {
  width: "0.25rem",
  height: "0.25rem",
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-muted"),
};
