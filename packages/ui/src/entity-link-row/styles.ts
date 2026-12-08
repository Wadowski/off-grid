// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { ENTITY_LINK_ROW_PADDING_BY_VARIANT, ENTITY_LINK_TONE_COLORS } from "../constants.js";
import { cssVar } from "../css-var.js";
import type { EntityLinkTone, EntityLinkVariant } from "./types.js";

export const entityLinkRowStyle = (
  variant: EntityLinkVariant,
  tone: EntityLinkTone,
): CSSProperties =>
  ({
    display: "flex",
    alignItems: "center",
    gap: cssVar("space-2"),
    padding: ENTITY_LINK_ROW_PADDING_BY_VARIANT[variant],
    color: cssVar("color-fg"),
    borderRadius: cssVar("radius-md"),
    "--og-entity-link-tone": ENTITY_LINK_TONE_COLORS[tone].color,
  }) as CSSProperties;

export const entityLinkMainStyle = (isActivatable: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: cssVar("space-2"),
  flex: 1,
  minWidth: 0,
  borderRadius: cssVar("radius-md"),
  cursor: isActivatable ? "pointer" : "default",
});

export const entityLinkTextStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  minWidth: 0,
};

export const entityLinkEllipsisStyle: CSSProperties = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

export const entityLinkTitleStyle: CSSProperties = {
  ...entityLinkEllipsisStyle,
  fontWeight: cssVar("font-weight-semibold"),
};

export const entityLinkSubtitleStyle: CSSProperties = {
  ...entityLinkEllipsisStyle,
  fontFamily: cssVar("font-family-mono"),
  color: cssVar("color-muted"),
};

export const entityLinkTrailingStyle: CSSProperties = {
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
};
