// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const familySpaceSkeletonCardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: tokens.space[4],
  padding: tokens.space[4],
  borderRadius: tokens.radius.lg,
  background: cssVar("color-surface"),
  boxShadow: cssVar("elevation-1"),
  borderStyle: "solid",
  borderWidth: "1px",
  borderColor: "transparent",
  borderLeftWidth: "4px",
  minWidth: 0,
};

export const familySpaceSkeletonHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: tokens.space[2],
};

export const familySpaceSkeletonIdentityStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  minWidth: 0,
};

export const familySpaceSkeletonTextStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  minWidth: 0,
};

export const familySpaceSkeletonFooterStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  paddingTop: tokens.space[3],
  borderTopStyle: "solid",
  borderTopWidth: "1px",
  borderTopColor: cssVar("color-surface-high"),
};
