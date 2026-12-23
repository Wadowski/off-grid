// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mealCoverStyle: CSSProperties = {
  aspectRatio: "5 / 2",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
  background: cssVar("color-surface-2"),
  color: cssVar("color-muted"),
};

export const mealCoverImageStyle: CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};
