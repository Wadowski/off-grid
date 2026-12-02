// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const calendarListSkeletonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const calendarRowSkeletonStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  padding: tokens.space[3],
};

export const calendarRowSkeletonTextStyle: CSSProperties = {
  display: "grid",
  flex: 1,
  gap: tokens.space[1],
};
