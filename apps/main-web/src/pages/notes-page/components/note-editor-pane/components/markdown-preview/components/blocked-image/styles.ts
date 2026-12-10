// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const blockedImageStyle: CSSProperties = {
  color: cssVar("color-muted"),
  fontStyle: "italic",
};
