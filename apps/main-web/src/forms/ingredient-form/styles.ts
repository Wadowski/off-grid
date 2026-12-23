// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const formStyle = (phone: boolean): CSSProperties => ({
  display: "grid",
  gap: tokens.space[4],
  textAlign: "left",
  paddingBottom: phone ? "6rem" : 0,
});

export const columnsStyle = (phone: boolean): CSSProperties =>
  phone
    ? { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: tokens.space[4] }
    : {
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
        gridTemplateRows: "auto auto 1fr",
        gridTemplateAreas: '"details macros" "allergens macros" "diet macros"',
        alignItems: "start",
        gap: tokens.space[4],
      };

export const cardAreaStyle = (phone: boolean, area: string): CSSProperties => ({
  minWidth: 0,
  gridArea: phone ? undefined : area,
});
