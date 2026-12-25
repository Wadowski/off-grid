// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const nutrientTableStyle: CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  fontFamily: cssVar("font-family-base"),
  fontSize: cssVar("font-size-body-md"),
  lineHeight: cssVar("line-height-body-md"),
};

const headStyle: CSSProperties = {
  padding: `${cssVar("space-1")} 0`,
  color: cssVar("color-muted"),
  fontSize: cssVar("font-size-label-sm"),
  fontWeight: cssVar("font-weight-medium"),
};

export const nutrientNameHeadStyle: CSSProperties = { ...headStyle, textAlign: "start" };

export const nutrientValueHeadStyle: CSSProperties = { ...headStyle, textAlign: "end" };

export const nutrientNameCellStyle: CSSProperties = {
  padding: `${cssVar("space-1")} 0`,
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
  textAlign: "start",
  fontWeight: cssVar("font-weight-regular"),
};

export const nutrientValueCellStyle: CSSProperties = {
  padding: `${cssVar("space-1")} 0`,
  borderTop: `1px solid ${cssVar("color-surface-2")}`,
  textAlign: "end",
  fontFamily: cssVar("font-family-mono"),
  fontSize: cssVar("font-size-mono-code"),
};
