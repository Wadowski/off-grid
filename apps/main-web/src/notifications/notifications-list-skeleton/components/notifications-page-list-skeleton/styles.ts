// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const notificationsPageListSkeletonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[5],
  minWidth: 0,
};

export const notificationsPageListSkeletonGroupStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
};

export const notificationsPageListSkeletonHeadingStyle: CSSProperties = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: cssVar("space-2"),
};
