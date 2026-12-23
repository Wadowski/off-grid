// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";
import type { OptionListDensity } from "../../types.js";

const ROW_MIN_HEIGHT: Record<OptionListDensity, string> = {
  comfortable: "2.75rem",
  compact: "2.25rem",
};

export const optionListRowStyle = (
  selected: boolean,
  density: OptionListDensity,
): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-3"),
  minHeight: ROW_MIN_HEIGHT[density],
  padding: `${cssVar("space-1")} ${cssVar("space-3")}`,
  borderRadius: cssVar("radius-md"),
  background: selected ? cssVar("color-accent-soft") : "transparent",
  color: cssVar("color-fg"),
  boxSizing: "border-box",
  cursor: "pointer",
  fontFamily: cssVar("font-family-base"),
});

export const optionListRowTextStyle: CSSProperties = {
  display: "grid",
  minWidth: 0,
};

export const optionListRowTrailingStyle: CSSProperties = {
  marginLeft: "auto",
  flexShrink: 0,
  color: cssVar("color-muted"),
};
