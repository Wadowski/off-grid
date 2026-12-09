// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const notesListSkeletonCardStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[3]}`,
};

export const notesListSkeletonListStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[2],
};
