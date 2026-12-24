// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneHeader } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { NOTES_LIST_SORT_OPTIONS } from "../../../../../../notes/constants.js";
import { notesListSortValueSchema } from "../../../../../../notes/notes-list-sort-preference-schema.js";
import { NOTES_LIST_HEADER_LABELS, NOTES_LIST_HEADER_TEST_IDS } from "./constants.js";
import type { NotesListHeaderProps } from "./types.js";

export const NotesListHeader = ({
  title,
  action,
  filterValue,
  onFilterChange,
  sort,
  onSortChange,
  sortDisabled,
  count,
  countKind,
}: NotesListHeaderProps) => {
  const { t } = useTranslation();
  const changeSort = (value: string) => {
    const parsed = notesListSortValueSchema.safeParse(value);
    if (parsed.success) {
      onSortChange(parsed.data);
    }
  };

  return (
    <ListPaneHeader
      heading={{ title, action }}
      labels={NOTES_LIST_HEADER_LABELS}
      testIds={NOTES_LIST_HEADER_TEST_IDS}
      filterPlaceholder={t("notes.list.filterPlaceholder")}
      filterValue={filterValue}
      onFilterChange={onFilterChange}
      sort={sort}
      sortOptions={NOTES_LIST_SORT_OPTIONS}
      onSortChange={changeSort}
      sortDisabled={sortDisabled}
      count={count}
      countKind={countKind}
    />
  );
};
