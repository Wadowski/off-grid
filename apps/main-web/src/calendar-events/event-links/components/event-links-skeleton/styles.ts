// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const eventLinksSkeletonRowsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const eventLinksSkeletonRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};
