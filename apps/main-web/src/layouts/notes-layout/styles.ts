// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const RAIL_COLUMN = "15rem";
const LIST_COLUMN = "20rem";

export const notesLayoutStyle = (phone: boolean): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: phone ? "minmax(0, 1fr)" : `${RAIL_COLUMN} ${LIST_COLUMN} minmax(0, 1fr)`,
  alignItems: "start",
  gap: tokens.space[4],
  minWidth: 0,
});

export const notesLayoutRailStyle: CSSProperties = {
  position: "sticky",
  top: `calc(3.5rem + ${tokens.space[4]})`,
  alignSelf: "start",
  minWidth: 0,
};
