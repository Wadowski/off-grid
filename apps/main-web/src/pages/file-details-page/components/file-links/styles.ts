// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const fileLinksStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  justifyItems: "start",
  minWidth: 0,
};
