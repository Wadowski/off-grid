// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { IconTile, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { Link } from "react-router-dom";
import {
  PERSONAL_OWNER,
  SMART_VIEW_ALL,
  SMART_VIEW_PINNED,
  TODO_OWNER,
} from "../../../../notes/constants.js";
import { toNotesPath } from "../../../../notes/to-notes-path.js";
import {
  collectionCardsStyle,
  collectionCardStyle,
  collectionCardTileSize,
  collectionCardTopStyle,
} from "./styles.js";
import type { CollectionCardsProps } from "./types.js";

export const CollectionCards = ({ counts, todoCount }: CollectionCardsProps) => (
  <nav style={collectionCardsStyle}>
    <Link
      to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_ALL })}
      style={collectionCardStyle}
      data-testid="collection-card-all"
    >
      <span style={collectionCardTopStyle}>
        <IconTile
          size={collectionCardTileSize}
          background={cssVar("color-accent-soft")}
          color={cssVar("color-accent")}
        >
          <MaterialIcon name="description" size="20px" color="currentColor" />
        </IconTile>
        <Text variant="subheading" element="span" value={String(counts.all)} />
      </span>
      <Text variant="action" textId="notes.rail.allNotes" />
    </Link>
    <Link
      to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_PINNED })}
      style={collectionCardStyle}
      data-testid="collection-card-pinned"
    >
      <span style={collectionCardTopStyle}>
        <IconTile
          size={collectionCardTileSize}
          background={cssVar("color-accent-soft")}
          color={cssVar("color-accent")}
        >
          <MaterialIcon name="push_pin" size="20px" color="currentColor" />
        </IconTile>
        <Text variant="subheading" element="span" value={String(counts.pinned)} />
      </span>
      <Text variant="action" textId="notes.rail.pinned" />
    </Link>
    <Link
      to={toNotesPath({ owner: TODO_OWNER, folder: SMART_VIEW_ALL })}
      style={collectionCardStyle}
      data-testid="collection-card-todo"
    >
      <span style={collectionCardTopStyle}>
        <IconTile
          size={collectionCardTileSize}
          background={cssVar("color-accent-soft")}
          color={cssVar("color-accent")}
        >
          <MaterialIcon name="checklist" size="20px" color="currentColor" />
        </IconTile>
        <Text variant="subheading" element="span" value={String(todoCount)} />
      </span>
      <Text variant="action" textId="notes.rail.todo" />
    </Link>
  </nav>
);
