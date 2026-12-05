// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { ENTITY_LINK_ROW_PADDING_BY_VARIANT } from "../constants.js";
import { cssVar } from "../css-var.js";
import { tokens } from "../tokens.js";
import type { EntityLinkVariant } from "../entity-link-row/types.js";

export const entityLinkListSkeletonCardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-2"),
  padding: tokens.space[7],
  borderRadius: cssVar("radius-lg"),
  background: `color-mix(in srgb, ${cssVar("color-surface-low")} 60%, transparent)`,
  boxShadow: cssVar("elevation-1"),
};

export const entityLinkListSkeletonRowsStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: cssVar("space-2"),
};

export const entityLinkListSkeletonRowStyle = (variant: EntityLinkVariant): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-2"),
  padding: ENTITY_LINK_ROW_PADDING_BY_VARIANT[variant],
  borderRadius: cssVar("radius-md"),
  background: `color-mix(in srgb, ${cssVar("color-surface")} 80%, transparent)`,
});

export const entityLinkListSkeletonTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[1],
  flex: 1,
  minWidth: 0,
};
