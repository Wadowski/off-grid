// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const linkPickerNoteRowContentStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[3],
  width: "100%",
  minWidth: 0,
  textAlign: "start",
};

export const linkPickerNoteRowTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  minWidth: 0,
  overflowWrap: "anywhere",
};

export const linkPickerNoteRowUnavailableStyle: CSSProperties = {
  opacity: 0.6,
};

export const linkPickerNoteRowTrailingStyle: CSSProperties = {
  flexShrink: 0,
  color: cssVar("color-muted"),
};
