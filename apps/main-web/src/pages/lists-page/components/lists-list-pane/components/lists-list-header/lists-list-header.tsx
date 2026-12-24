// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneHeader } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { LISTS_LIST_SORT_OPTIONS } from "../../../../../../lists/constants.js";
import { listsSortValueSchema } from "../../../../../../lists/lists-sort-preference-schema.js";
import { LISTS_LIST_HEADER_LABELS, LISTS_LIST_HEADER_TEST_IDS } from "./constants.js";
import type { ListsListHeaderProps } from "./types.js";

export const ListsListHeader = ({
  heading,
  filterValue,
  onFilterChange,
  sort,
  onSortChange,
  sortDisabled,
  count,
  countKind,
}: ListsListHeaderProps) => {
  const { t } = useTranslation();
  const changeSort = (value: string) => {
    const parsed = listsSortValueSchema.safeParse(value);
    if (parsed.success) {
      onSortChange(parsed.data);
    }
  };

  return (
    <ListPaneHeader
      heading={heading}
      labels={LISTS_LIST_HEADER_LABELS}
      testIds={LISTS_LIST_HEADER_TEST_IDS}
      filterPlaceholder={t("lists.list.filterPlaceholder")}
      filterValue={filterValue}
      onFilterChange={onFilterChange}
      sort={sort}
      sortOptions={LISTS_LIST_SORT_OPTIONS}
      onSortChange={changeSort}
      sortDisabled={sortDisabled}
      count={count}
      countKind={countKind}
    />
  );
};
