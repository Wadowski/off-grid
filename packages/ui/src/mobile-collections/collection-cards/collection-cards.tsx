// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../css-var.js";
import { IconTile } from "../../icon-tile/icon-tile.js";
import { MaterialIcon } from "../../material-icon/material-icon.js";
import { Text } from "../../text/text.js";
import {
  collectionCardsStyle,
  collectionCardStyle,
  collectionCardTileSize,
  collectionCardTopStyle,
} from "./styles.js";
import type { CollectionCardsProps } from "./types.js";

export const CollectionCards = ({ cards, renderLink }: CollectionCardsProps) => (
  <nav style={collectionCardsStyle}>
    {cards.map((card) =>
      renderLink(card.to, {
        style: collectionCardStyle,
        "data-testid": card.testId,
        children: (
          <>
            <span style={collectionCardTopStyle}>
              <IconTile
                size={collectionCardTileSize}
                background={cssVar("color-accent-soft")}
                color={cssVar("color-accent")}
              >
                <MaterialIcon name={card.icon} size="20px" color="currentColor" />
              </IconTile>
              <Text variant="subheading" element="span" value={String(card.count)} />
            </span>
            {card.label}
          </>
        ),
      }),
    )}
  </nav>
);
