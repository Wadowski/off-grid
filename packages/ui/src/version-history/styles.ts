// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";

export const versionHistoryStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-8"),
};

export const versionHistoryHeadingStyle: CSSProperties = {
  margin: 0,
};

export const versionHistoryListStyle: CSSProperties = {
  listStyle: "none",
  padding: 0,
  margin: 0,
};

export const versionRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: cssVar("space-2"),
  minHeight: "2rem",
};

export const versionNameStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "baseline",
  gap: cssVar("space-1"),
};

export const versionDateStyle: CSSProperties = {
  color: cssVar("color-muted"),
};
