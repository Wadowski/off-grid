// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listItemRowsSectionStyle: CSSProperties = {
  display: "grid",
  gap: 0,
};

export const listItemRowsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  margin: 0,
  padding: 0,
  listStyle: "none",
};

export const listItemDoneHeadingStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  marginTop: tokens.space[2],
};
