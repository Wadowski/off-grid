// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { SHELL_PHONE_CONTENT_HEIGHT } from "../../../../layouts/app-shell/styles.js";

export const mobileFolderListStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[5],
  minWidth: 0,
  minHeight: SHELL_PHONE_CONTENT_HEIGHT,
  padding: tokens.space[4],
};

export const mobileFolderListTitleStyle: CSSProperties = {
  fontSize: cssVar("font-size-headline-xl"),
  lineHeight: cssVar("line-height-headline-xl"),
  letterSpacing: cssVar("letter-spacing-headline-xl"),
  fontWeight: cssVar("font-weight-semibold"),
};

export const mobileFolderListToolbarStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
};

export const mobileFolderListDividerStyle: CSSProperties = {
  flexShrink: 0,
  width: "1px",
  height: "1rem",
  background: cssVar("color-line"),
};
