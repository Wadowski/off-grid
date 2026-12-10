// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "@offgrid/ui";

export const searchResultsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-3"),
  padding: `0 ${cssVar("space-2")} ${cssVar("space-3")}`,
};
