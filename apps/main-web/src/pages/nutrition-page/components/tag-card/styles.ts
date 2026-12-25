// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const tagCardHeadingStyle: CSSProperties = {
  margin: 0,
};

export const tagCardTagsStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: tokens.space[2],
};

export const tagCardEmptyStyle: CSSProperties = {
  color: cssVar("color-muted"),
};
