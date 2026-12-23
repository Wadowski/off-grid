// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const editorStepsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[8],
  listStyle: "none",
  padding: 0,
  margin: 0,
};

export const addStepStyle: CSSProperties = {
  alignSelf: "flex-start",
};
