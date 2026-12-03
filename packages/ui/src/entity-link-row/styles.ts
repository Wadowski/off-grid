// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { ENTITY_LINK_ROW_HEIGHT_BY_VARIANT } from "../constants.js";
import { cssVar } from "../css-var.js";
import type { EntityLinkVariant } from "./types.js";

export const entityLinkRowStyle = (variant: EntityLinkVariant): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-3"),
  minHeight: ENTITY_LINK_ROW_HEIGHT_BY_VARIANT[variant],
  padding: `${cssVar("space-2")} ${cssVar("space-3")}`,
  color: cssVar("color-fg"),
  borderRadius: cssVar("radius-md"),
});

export const entityLinkTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  minWidth: 0,
};

export const entityLinkTitleStyle: CSSProperties = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

export const entityLinkTrailingStyle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
  color: cssVar("color-muted"),
};
