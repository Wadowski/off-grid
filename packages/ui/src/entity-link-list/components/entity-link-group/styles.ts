// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";

export const entityLinkGroupStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-2"),
};

export const entityLinkGroupHeadingStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  gap: cssVar("space-2"),
};

export const entityLinkGroupRowsStyle: CSSProperties = {
  listStyle: "none",
  margin: 0,
  padding: 0,
};

export const entityLinkGroupItemStyle: CSSProperties = {
  borderBottom: `1px solid ${cssVar("color-line")}`,
};
