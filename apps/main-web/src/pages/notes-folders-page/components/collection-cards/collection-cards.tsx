// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CountPill, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { PERSONAL_OWNER, SMART_VIEW_ALL, SMART_VIEW_PINNED } from "../../../../notes/constants.js";
import { toNotesPath } from "../../../../notes/to-notes-path.js";
import { collectionCardsStyle, collectionCardStyle } from "./styles.js";
import type { CollectionCardsProps } from "./types.js";

export const CollectionCards = ({ counts }: CollectionCardsProps) => (
  <nav style={collectionCardsStyle}>
    <Link
      to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_ALL })}
      style={collectionCardStyle}
      data-testid="collection-card-all"
    >
      <MaterialIcon name="description" size="24px" color={cssVar("color-accent")} />
      <Text variant="label" textId="notes.rail.allNotes" />
      <CountPill count={counts.all} />
    </Link>
    <Link
      to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_PINNED })}
      style={collectionCardStyle}
      data-testid="collection-card-pinned"
    >
      <MaterialIcon name="push_pin" size="24px" color={cssVar("color-accent")} />
      <Text variant="label" textId="notes.rail.pinned" />
      <CountPill count={counts.pinned} />
    </Link>
  </nav>
);
