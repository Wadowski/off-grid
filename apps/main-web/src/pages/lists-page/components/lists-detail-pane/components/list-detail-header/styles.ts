// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const listDetailHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: tokens.space[2],
};

export const listDetailHeaderActionStyle: CSSProperties = {
  marginInlineStart: "auto",
};
