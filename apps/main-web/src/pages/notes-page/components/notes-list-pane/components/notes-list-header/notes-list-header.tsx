// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Select, Text, TextField, VisuallyHidden } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { NOTES_LIST_SORT_OPTIONS } from "../../../../../../notes/constants.js";
import { notesListSortValueSchema } from "../../../../../../notes/notes-list-sort-preference-schema.js";
import type { NotesListHeaderProps } from "./types.js";
import {
  notesListHeaderStyle,
  notesListSortControlStyle,
  notesListSortRowStyle,
} from "./styles.js";

export const NotesListHeader = ({
  filterValue,
  onFilterChange,
  sort,
  onSortChange,
  sortDisabled,
  count,
  countKind,
}: NotesListHeaderProps) => {
  const { t } = useTranslation();
  return (
    <div style={notesListHeaderStyle}>
      <TextField
        type="search"
        label={
          <VisuallyHidden>
            <Text variant="caption" textId="notes.list.filterLabel" />
          </VisuallyHidden>
        }
        placeholder={t("notes.list.filterPlaceholder")}
        value={filterValue}
        onChange={(event) => onFilterChange(event.target.value)}
        leading={<MaterialIcon name="filter_list" size="18px" color={cssVar("color-muted")} />}
        data-testid="notes-list-filter"
      />
      <div style={notesListSortRowStyle}>
        <div style={notesListSortControlStyle}>
          <Text variant="caption" textId="notes.list.sortLabel" />
          <Select
            labelTextId="notes.list.sortLabel"
            variant="default"
            value={sort}
            disabled={sortDisabled}
            onChange={(event) => {
              const parsed = notesListSortValueSchema.safeParse(event.target.value);
              if (parsed.success) {
                onSortChange(parsed.data);
              }
            }}
            options={NOTES_LIST_SORT_OPTIONS}
            data-testid="notes-list-sort"
          />
        </div>
        {count === null ? null : (
          <Text
            variant="caption"
            textId={countKind === "items" ? "notes.list.itemCount" : "notes.list.resultCount"}
            values={{ count }}
            aria-live="polite"
            data-testid="notes-list-count"
          />
        )}
      </div>
    </div>
  );
};
