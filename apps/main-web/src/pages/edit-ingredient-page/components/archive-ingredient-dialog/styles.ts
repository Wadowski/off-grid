// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const archiveDialogStyle = (narrow: boolean): CSSProperties =>
  narrow
    ? { display: "grid", gap: tokens.space[8], padding: `0 ${tokens.space[4]} ${tokens.space[4]}` }
    : { display: "grid", gap: tokens.space[3], padding: tokens.space[5], maxWidth: "25rem" };

export const archiveDialogFooterStyle = (narrow: boolean): CSSProperties =>
  narrow
    ? { display: "grid", gap: tokens.space[2] }
    : { display: "flex", justifyContent: "flex-end", gap: tokens.space[2] };
