// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const sectionStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
};

export const sectionHeadingRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const sectionHeadingStyle: CSSProperties = {
  margin: 0,
  display: "flex",
  alignItems: "center",
  gap: tokens.space[1],
};

export const sectionTitleStyle: CSSProperties = {
  fontWeight: tokens.font.weight.semibold,
};

export const sectionTimeStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontFamily: tokens.font.family.mono,
};

export const sectionListStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
  margin: 0,
  padding: 0,
};

export const sectionAddStyle: CSSProperties = {
  display: "grid",
  minHeight: "2.75rem",
};

export const sectionAddLabelStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: tokens.space[1],
  color: cssVar("color-primary"),
};

export const nothingPlannedStyle: CSSProperties = {
  color: cssVar("color-muted"),
};
