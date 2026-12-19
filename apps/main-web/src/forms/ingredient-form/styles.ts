// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const formStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[5],
  textAlign: "left",
};

export const columnsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 20rem), 1fr))",
  gap: tokens.space[6],
  alignItems: "start",
};

export const sectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[5],
  minWidth: 0,
};

export const actionsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  justifyContent: "flex-end",
  gap: tokens.space[3],
};
