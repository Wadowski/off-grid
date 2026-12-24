// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileItemRowsStyle: CSSProperties = {
  display: "grid",
  gap: "1px",
  listStyle: "none",
  margin: 0,
  padding: 0,
  overflow: "hidden",
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: cssVar("radius-lg"),
  background: cssVar("color-line"),
};
