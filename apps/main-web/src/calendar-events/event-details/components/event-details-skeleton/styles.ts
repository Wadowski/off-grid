// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const eventDetailsSkeletonRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};

export const eventDetailsSkeletonLinesStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gap: tokens.space[1],
};
