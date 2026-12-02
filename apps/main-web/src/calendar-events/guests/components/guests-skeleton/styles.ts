// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const guestsSkeletonRowsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  listStyle: "none",
  margin: 0,
  padding: 0,
};

export const guestsSkeletonRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
};
