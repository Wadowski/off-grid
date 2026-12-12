// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const linkPickerEventRowContentStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  width: "100%",
  minWidth: 0,
  textAlign: "start",
};

export const linkPickerEventRowTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  minWidth: 0,
  overflowWrap: "anywhere",
};

export const linkPickerEventRowDotStyle = (color: string): CSSProperties => ({
  flexShrink: 0,
  width: tokens.space[3],
  height: tokens.space[3],
  borderRadius: cssVar("radius-full"),
  background: color,
});

export const linkPickerEventRowDisabledStyle: CSSProperties = {
  opacity: 0.6,
};
