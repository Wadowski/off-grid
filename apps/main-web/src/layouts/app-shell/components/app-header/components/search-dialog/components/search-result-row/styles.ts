// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "@offgrid/ui";

export const searchResultRowStyle = (highlighted: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-3"),
  minHeight: "44px",
  padding: `${cssVar("space-2")} ${cssVar("space-3")}`,
  borderRadius: cssVar("radius-md"),
  background: highlighted ? cssVar("color-surface-2") : "transparent",
  color: cssVar("color-fg"),
  cursor: "pointer",
});

export const searchResultTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
};
