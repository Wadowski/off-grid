// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import { TOAST_Z_INDEX } from "../constants.js";
import { tokens } from "../tokens.js";
import { TOAST_REGION_SLIDE } from "./constants.js";
import type { ToastRegionPlacement } from "./types.js";

const TOAST_REGION_PLACEMENT_STYLES: Record<ToastRegionPlacement, CSSProperties> = {
  "bottom-start": {
    left: cssVar("space-6"),
    bottom: cssVar("space-6"),
  },
  top: {
    left: cssVar("space-4"),
    right: cssVar("space-4"),
    top: `calc(${tokens.size.header} + env(safe-area-inset-top, 0px) + ${cssVar("space-2")})`,
  },
};

export const toastRegionStyle = (placement: ToastRegionPlacement): CSSProperties => ({
  position: "fixed",
  zIndex: TOAST_Z_INDEX,
  display: "flex",
  flexDirection: "column",
  pointerEvents: "none",
  ...TOAST_REGION_PLACEMENT_STYLES[placement],
  ["--og-toast-slide" as string]: TOAST_REGION_SLIDE[placement],
});

export const toastStackStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-2"),
};
