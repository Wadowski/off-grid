// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

const PHONE_COLUMNS = "minmax(0, 1fr)";
const RAIL_COLUMN = "minmax(11rem, min(15rem, 22%))";
const LIST_COLUMN = "minmax(14rem, min(20rem, 30%))";
const DETAIL_COLUMN = "minmax(0, 1fr)";
const DESKTOP_COLUMNS = `${RAIL_COLUMN} ${LIST_COLUMN} ${DETAIL_COLUMN}`;

export const listsLayoutStyle = (phone: boolean): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: phone ? PHONE_COLUMNS : DESKTOP_COLUMNS,
  alignItems: "start",
  gap: tokens.space[4],
  minWidth: 0,
});

export const listsLayoutRailStyle: CSSProperties = {
  position: "sticky",
  top: `calc(3.5rem + ${tokens.space[4]})`,
  alignSelf: "start",
  minWidth: 0,
};
