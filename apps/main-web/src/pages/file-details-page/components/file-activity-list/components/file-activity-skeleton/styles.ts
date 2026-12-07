// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const skeletonActivityListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  padding: tokens.space[3],
  minWidth: 0,
};
