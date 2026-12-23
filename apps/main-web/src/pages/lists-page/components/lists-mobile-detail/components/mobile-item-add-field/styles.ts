// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const frameStyle = (focused: boolean): CSSProperties => ({
  borderRadius: tokens.radius.md,
  border: `1.5px solid ${cssVar("color-accent")}`,
  boxShadow: focused
    ? `0 0 0 ${tokens.focusRing.width} color-mix(in srgb, ${cssVar("color-accent")} 25%, transparent)`
    : "none",
});

export const labelStyle: CSSProperties = {
  display: "block",
  marginBottom: tokens.space[1],
};

export const addTypedLabelStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: tokens.space[9],
  overflowWrap: "anywhere",
};
