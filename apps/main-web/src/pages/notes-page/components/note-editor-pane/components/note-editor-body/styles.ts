// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const noteEditorBodyStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
  maxWidth: "56rem",
  width: "100%",
  justifySelf: "center",
};

export const noteEditorStackStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
  position: "relative",
};
