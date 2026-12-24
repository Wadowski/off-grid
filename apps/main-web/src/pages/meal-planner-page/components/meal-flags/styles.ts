// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const flagTimeStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontFamily: tokens.font.family.mono,
};

export const flagStatusStyle: CSSProperties = {
  alignSelf: "flex-start",
  padding: `0 ${tokens.space[2]}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-surface-high"),
  color: cssVar("color-primary"),
};

export const flagWarningStyle: CSSProperties = {
  alignSelf: "flex-start",
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  padding: `1px ${tokens.space[2]}`,
  borderRadius: cssVar("radius-full"),
  background: cssVar("color-surface-high"),
  color: cssVar("color-warn"),
};

export const flagNewVersionStyle: CSSProperties = {
  color: cssVar("color-primary"),
  fontWeight: tokens.font.weight.semibold,
};
