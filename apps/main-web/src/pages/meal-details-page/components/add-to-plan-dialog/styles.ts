// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const addToPlanDialogStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
  width: "min(28rem, 92vw)",
  padding: tokens.space[5],
};

export const addToPlanHeadingStyle: CSSProperties = {
  margin: 0,
};

export const addToPlanFieldStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
};

export const addToPlanActionsStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
  gap: tokens.space[2],
};
