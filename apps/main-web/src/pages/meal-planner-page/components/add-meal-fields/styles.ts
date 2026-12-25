// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const fieldsStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.1fr) minmax(8.25rem, 1.1fr) minmax(0, 0.6fr)",
  alignItems: "end",
  gap: tokens.space[2],
};

export const dayFieldStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
};

export const narrowFieldsStyle: CSSProperties = {
  ...fieldsStyle,
  gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)",
};

export const fullRowDayFieldStyle: CSSProperties = {
  ...dayFieldStyle,
  gridColumn: "1 / -1",
};

export const withoutServingsFieldsStyle: CSSProperties = {
  ...fieldsStyle,
  gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr)",
};
