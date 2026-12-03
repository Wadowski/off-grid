// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@offgrid/ui";
import type { CSSProperties } from "react";
import type { NotificationRowSkeletonDensity } from "./types.js";

export const notificationRowSkeletonRootStyle = (
  density: NotificationRowSkeletonDensity,
): CSSProperties => ({
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-3"),
  padding: cssVar("space-4"),
  minWidth: 0,
  ...(density === "full"
    ? {
        background: cssVar("color-surface"),
        borderRadius: cssVar("radius-lg"),
        boxShadow: cssVar("elevation-2"),
      }
    : {}),
});

export const notificationRowSkeletonActivatorStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: cssVar("space-3"),
  width: "100%",
  minWidth: 0,
};

export const notificationRowSkeletonTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-1"),
  flex: 1,
  minWidth: 0,
};

export const notificationRowSkeletonHeaderStyle: CSSProperties = {
  padding: `${cssVar("space-1")} 0`,
};
