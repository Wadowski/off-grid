// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { eventDialogShellStyle } from "../dialog-styles.js";

export const newEventIconTileBackground = `color-mix(in srgb, ${cssVar("color-primary")} 12%, transparent)`;

export const newEventHeadingStyle: CSSProperties = {
  margin: 0,
  fontSize: tokens.font.size["headline-sm"],
  lineHeight: tokens.font.lineHeight["headline-sm"],
  letterSpacing: tokens.font.letterSpacing["headline-sm"],
  fontWeight: tokens.font.weight.semibold,
};

export const newEventBodyStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[3],
  padding: `${tokens.space[4]} ${tokens.space[5]}`,
  overflowY: "auto",
  minHeight: 0,
};

const newEventNarrowBodyStyle: CSSProperties = {
  ...newEventBodyStyle,
  padding: `${tokens.space[4]} ${tokens.space[5]} ${tokens.space[6]}`,
  overscrollBehavior: "contain",
};

export const newEventBodyStyleFor = (narrow: boolean): CSSProperties =>
  narrow ? newEventNarrowBodyStyle : newEventBodyStyle;

const newEventNarrowShellStyle: CSSProperties = {
  ...eventDialogShellStyle,
  flex: "1 1 auto",
  maxHeight: "none",
};

export const newEventShellStyleFor = (narrow: boolean): CSSProperties =>
  narrow ? newEventNarrowShellStyle : eventDialogShellStyle;

export const newEventErrorStyle: CSSProperties = {
  margin: 0,
};
