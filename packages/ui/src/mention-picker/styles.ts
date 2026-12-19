// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";
import type { CSSProperties } from "react";
import type { MentionPickerPlacement } from "./types.js";

const MENTION_PICKER_BASE_STYLE: CSSProperties = {
  zIndex: 30,
  display: "grid",
  gap: tokens.space[1],
  boxSizing: "border-box",
  padding: tokens.space[2],
  border: `1px solid ${cssVar("color-line")}`,
  borderRadius: cssVar("radius-md"),
  background: cssVar("color-surface"),
  color: cssVar("color-fg"),
  boxShadow: cssVar("elevation-2"),
};

export const mentionPickerStyle = (
  placement: MentionPickerPlacement,
  bottomOffset: string,
): CSSProperties =>
  placement === "phone"
    ? {
        ...MENTION_PICKER_BASE_STYLE,
        position: "fixed",
        left: tokens.space[4],
        right: tokens.space[4],
        bottom: bottomOffset,
      }
    : {
        ...MENTION_PICKER_BASE_STYLE,
        position: "absolute",
        left: 0,
        bottom: 0,
        width: "min(20rem, 100%)",
      };
