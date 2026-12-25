// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const avatarStyle = (size: string, outlined: boolean): CSSProperties => ({
  boxSizing: "border-box",
  border: outlined ? `1px solid ${cssVar("color-line")}` : undefined,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: size,
  height: size,
  borderRadius: cssVar("radius-full"),
  background: cssVar(outlined ? "color-surface" : "color-accent-soft"),
  color: cssVar("color-primary"),
  fontFamily: cssVar("font-family-heading"),
  fontSize: cssVar("font-size-label-md"),
  fontWeight: cssVar("font-weight-semibold"),
});

export const avatarSolidStyle: CSSProperties = {
  background: cssVar("color-accent"),
  color: cssVar("color-accent-fg"),
};
