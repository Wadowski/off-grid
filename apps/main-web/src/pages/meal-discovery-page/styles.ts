// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const discoveryPageStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
  alignContent: "start",
};

export const discoveryBackStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifySelf: "start",
  gap: tokens.space[1],
  color: cssVar("color-primary"),
  textDecoration: "none",
};

export const discoveryToolbarStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.space[2],
};

export const discoverySearchStyle: CSSProperties = {
  flex: "1 1 12rem",
  maxWidth: "20rem",
};

export const discoveryFiltersButtonStyle: CSSProperties = {
  marginLeft: "auto",
};

export const discoveryButtonLabelStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[2],
};

export const discoveryGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))",
  gap: tokens.space[3],
};

export const discoveryMoreStyle: CSSProperties = {
  display: "grid",
  justifyItems: "center",
  gap: tokens.space[2],
};

export const discoveryResultsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};
