// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { HEADER_HEIGHT } from "../../../../../../layouts/app-shell/constants.js";

export const noteEditorBodyStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[3],
  minWidth: 0,
  maxWidth: "56rem",
  width: "100%",
  justifySelf: "center",
};

export const mobileNoteEditorBodyStyle = (bottomInset: string): CSSProperties => ({
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
  width: "100%",
  paddingBottom: bottomInset,
});

export const mobileTopBarStyle: CSSProperties = {
  position: "sticky",
  top: HEADER_HEIGHT,
  zIndex: 20,
  display: "grid",
  gap: tokens.space[1],
  paddingTop: "env(safe-area-inset-top)",
  paddingBottom: tokens.space[1],
  background: cssVar("color-bg"),
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const mobileSaveRowStyle: CSSProperties = {
  display: "flex",
  justifyContent: "flex-end",
};

export const noteEditorStackStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: tokens.space[3],
  minWidth: 0,
  position: "relative",
};

export const rawEditorFrameStyle: CSSProperties = {
  position: "relative",
  minWidth: 0,
};
