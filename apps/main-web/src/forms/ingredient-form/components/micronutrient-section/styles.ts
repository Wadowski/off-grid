// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const micronutrientStyle: CSSProperties = {
  display: "grid",
  justifyItems: "start",
  gap: tokens.space[3],
};

export const micronutrientBodyStyle: CSSProperties = {
  display: "grid",
  justifySelf: "stretch",
  gap: tokens.space[4],
};
