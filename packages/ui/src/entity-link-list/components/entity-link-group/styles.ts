// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../../../css-var.js";

export const entityLinkGroupStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-2"),
  minWidth: 0,
};

export const entityLinkGroupHeadingStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-2"),
};

export const entityLinkGroupLabelStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontWeight: cssVar("font-weight-semibold"),
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};

export const entityLinkGroupRowsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-2"),
  listStyle: "none",
  margin: 0,
  padding: 0,
};

export const entityLinkGroupItemStyle: CSSProperties = {
  margin: 0,
  padding: 0,
};
