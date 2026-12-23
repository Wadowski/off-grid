// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";
import type { SuggestionPickerPlacement } from "./types.js";

const SUGGESTION_PICKER_BASE_STYLE: CSSProperties = {
  display: "grid",
  gap: tokens.space[1],
  boxSizing: "border-box",
  padding: tokens.space[1],
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  boxShadow: cssVar("elevation-2"),
};

export const suggestionPickerStyle = (
  placement: SuggestionPickerPlacement,
  scrollMarginBottom: string | undefined,
): CSSProperties =>
  placement === "phone"
    ? { ...SUGGESTION_PICKER_BASE_STYLE, marginTop: tokens.space[2], scrollMarginBottom }
    : {
        ...SUGGESTION_PICKER_BASE_STYLE,
        position: "absolute",
        top: `calc(100% + ${tokens.space[1]})`,
        left: 0,
        right: 0,
        maxWidth: "28.75rem",
        zIndex: 30,
      };

export const suggestionHeadingStyle: CSSProperties = {
  padding: `${tokens.space[1]} ${tokens.space[4]} 0`,
  color: cssVar("color-muted"),
};
