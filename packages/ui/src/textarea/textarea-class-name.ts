// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { TextareaProps } from "./types.js";

export const textareaClassName = (
  variant: NonNullable<TextareaProps["variant"]>,
  mono: boolean,
): string =>
  ["og-input", "og-textarea", variant === "bare" && "og-textarea-bare", mono && "og-textarea-mono"]
    .filter((className): className is string => typeof className === "string")
    .join(" ");
