// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FileTypeIcon, MaterialIcon, Text } from "@offgrid/ui";
import {
  SEARCH_LIST_IN_TEXT_IDS,
  SEARCH_LIST_TYPE_TEXT_IDS,
} from "../../../../../../../../global-search/constants.js";
import type { SearchResultRowProps } from "./types.js";
import { searchResultRowStyle, searchResultTextStyle } from "./styles.js";

export const SearchResultRow = ({ id, item, highlighted, onOpen }: SearchResultRowProps) => (
  <div
    id={id}
    role="option"
    aria-selected={highlighted}
    className="og-focusable"
    style={searchResultRowStyle(highlighted)}
    data-testid="search-result-row"
    data-source={item.sourceId}
    onClick={() => onOpen(item)}
  >
    {item.iconKind === "event" ? (
      <MaterialIcon name="event" size="22px" color="currentColor" />
    ) : item.iconKind === "note" ? (
      <MaterialIcon name="description" size="22px" color="currentColor" />
    ) : item.iconKind === "list" ? (
      <MaterialIcon name="checklist" size="22px" color="currentColor" />
    ) : (
      <FileTypeIcon kind={item.iconKind} size="sm" />
    )}
    <div style={searchResultTextStyle}>
      {item.iconKind === "note" && item.title.trim() === "" ? (
        <Text variant="body" textId="notes.list.untitled" />
      ) : (
        <Text variant="body" value={item.title} />
      )}
      {item.subtitle === null ? null : item.subtitle.kind === "inPath" ? (
        <Text
          variant="caption"
          textId="shell.search.folderIn"
          values={{ path: item.subtitle.path }}
        />
      ) : item.subtitle.kind === "listType" ? (
        <Text variant="caption" textId={SEARCH_LIST_TYPE_TEXT_IDS[item.subtitle.listType]} />
      ) : item.subtitle.kind === "inList" ? (
        <Text
          variant="caption"
          textId={SEARCH_LIST_IN_TEXT_IDS[item.subtitle.listType]}
          values={{ listTitle: item.subtitle.listTitle }}
        />
      ) : (
        <Text variant="caption" value={item.subtitle.value} />
      )}
    </div>
  </div>
);
