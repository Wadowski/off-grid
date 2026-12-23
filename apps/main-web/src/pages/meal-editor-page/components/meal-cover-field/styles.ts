// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const coverFieldStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};

export const coverPreviewStyle: CSSProperties = {
  width: "12.5rem",
  height: "7.5rem",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
  padding: tokens.space[2],
  textAlign: "center",
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface-2"),
  color: cssVar("color-muted"),
};

export const coverPreviewEmptyStyle: CSSProperties = {
  ...coverPreviewStyle,
  background: "transparent",
  border: `1px dashed ${cssVar("color-line")}`,
};

export const coverPreviewImageStyle: CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

export const coverActionsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[2],
};

export const coverButtonLabelStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[2],
};
