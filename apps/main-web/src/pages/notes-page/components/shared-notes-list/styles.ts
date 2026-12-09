// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const sharedNotesListStyle: CSSProperties = {
  display: "grid",
  alignContent: "start",
  gap: tokens.space[3],
  minHeight: 0,
  overflowY: "auto",
};

export const sharedNotesListRowsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
};
