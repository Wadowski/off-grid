// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const mobileEditorHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
  minHeight: "2.75rem",
};

export const mobileEditorBackStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  minWidth: "2.75rem",
  minHeight: "2.75rem",
  paddingRight: tokens.space[2],
  color: cssVar("color-primary"),
  textDecoration: "none",
};

export const mobileEditorActionsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  flexShrink: 0,
};
