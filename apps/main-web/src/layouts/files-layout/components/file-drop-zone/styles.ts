// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar, tokens } from "@offgrid/ui";

export const fileDropZoneStyle: CSSProperties = {
  position: "relative",
  borderRadius: cssVar("radius-lg"),
  minWidth: 0,
  minHeight: `calc(100dvh - ${tokens.size.header} - ${tokens.space[4]} - ${tokens.space[6]})`,
};

export const fileDropZoneContentStyle: CSSProperties = {
  minWidth: 0,
};

export const fileDropZoneDimmedContentStyle: CSSProperties = {
  ...fileDropZoneContentStyle,
  filter: "blur(2px)",
  opacity: 0.4,
  pointerEvents: "none",
};

export const fileDropZoneAnimatedContentStyle: CSSProperties = {
  transition: `filter ${cssVar("motion-duration-slow")} ${cssVar("motion-ease-standard")}, opacity ${cssVar("motion-duration-slow")} ${cssVar("motion-ease-standard")}`,
};
