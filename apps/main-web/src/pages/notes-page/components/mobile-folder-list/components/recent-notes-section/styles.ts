// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const recentNotesSectionStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};

export const recentNotesListStyle: CSSProperties = {
  display: "grid",
  borderRadius: tokens.radius.lg,
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface"),
  overflow: "hidden",
};

export const recentNotesGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: tokens.space[3],
};
