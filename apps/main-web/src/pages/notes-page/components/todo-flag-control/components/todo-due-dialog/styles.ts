// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const todoDueDialogFormStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  padding: tokens.space[4],
  minWidth: 0,
};

export const todoDueDialogFooterStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  flexWrap: "wrap",
  gap: tokens.space[2],
};
