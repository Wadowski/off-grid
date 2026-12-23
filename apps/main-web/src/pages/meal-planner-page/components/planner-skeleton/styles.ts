// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const gridSkeletonStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "6rem repeat(7, minmax(0, 1fr))",
  gap: tokens.space[2],
};

export const daySkeletonStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[8],
};
