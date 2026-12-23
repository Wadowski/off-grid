// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const formActionsStyle = (phone: boolean): CSSProperties =>
  phone
    ? {
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)",
        gap: tokens.space[2],
      }
    : { display: "flex", flexWrap: "wrap", gap: tokens.space[2] };
