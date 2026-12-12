// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "@offgrid/ui";

export const searchTabsStyle: CSSProperties = {
  display: "flex",
  gap: cssVar("space-2"),
  padding: `0 ${cssVar("space-3")}`,
  overflowX: "auto",
};

export const searchTabStyle = (selected: boolean): CSSProperties => ({
  display: "inline-flex",
  alignItems: "center",
  gap: cssVar("space-1"),
  minHeight: "44px",
  padding: `0 ${cssVar("space-3")}`,
  borderWidth: 0,
  borderBottom: `2px solid ${selected ? cssVar("color-primary") : "transparent"}`,
  background: "transparent",
  color: selected ? cssVar("color-primary") : cssVar("color-muted"),
  fontFamily: cssVar("font-family-base"),
  fontWeight: cssVar("font-weight-semibold"),
  cursor: "pointer",
  whiteSpace: "nowrap",
});
