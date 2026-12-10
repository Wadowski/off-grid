// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const markdownPreviewStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
  minWidth: 0,
  color: cssVar("color-fg"),
  fontFamily: cssVar("font-family-base"),
  fontSize: cssVar("font-size-body-md"),
  lineHeight: cssVar("line-height-body-md"),
  overflowWrap: "anywhere",
};

export const markdownHeadingStyle: CSSProperties = {
  margin: 0,
  fontSize: cssVar("font-size-headline-md"),
  lineHeight: cssVar("line-height-headline-md"),
  fontWeight: cssVar("font-weight-semibold"),
};

export const markdownParagraphStyle: CSSProperties = {
  margin: 0,
};

export const markdownQuoteStyle: CSSProperties = {
  margin: 0,
  paddingLeft: tokens.space[3],
  borderLeft: `3px solid ${cssVar("color-accent")}`,
  color: cssVar("color-muted"),
  fontStyle: "italic",
};

export const markdownListStyle: CSSProperties = {
  margin: 0,
  paddingLeft: tokens.space[5],
  display: "grid",
  gap: tokens.space[1],
};

export const markdownInlineCodeStyle: CSSProperties = {
  fontFamily: cssVar("font-family-mono"),
  padding: "0 0.25rem",
  borderRadius: cssVar("radius-sm"),
  background: cssVar("color-surface-low"),
};

export const markdownCodeBlockStyle: CSSProperties = {
  margin: 0,
  padding: tokens.space[3],
  overflowX: "auto",
  borderRadius: cssVar("radius-md"),
  border: `1px solid ${cssVar("color-line")}`,
  background: cssVar("color-surface-low"),
  fontFamily: cssVar("font-family-mono"),
  whiteSpace: "pre",
};

export const markdownTaskListStyle: CSSProperties = {
  listStyle: "none",
  margin: 0,
  paddingLeft: 0,
  display: "grid",
  gap: tokens.space[1],
};

export const markdownEmptyStyle: CSSProperties = {
  color: cssVar("color-muted"),
};
