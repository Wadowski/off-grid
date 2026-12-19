// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Select } from "../../../select/select.js";
import { Text } from "../../../text/text.js";
import { TextField } from "../../../text-field/text-field.js";
import { VisuallyHidden } from "../../../visually-hidden/visually-hidden.js";
import {
  listPaneHeaderSortControlStyle,
  listPaneHeaderSortRowStyle,
  listPaneHeaderStyle,
} from "./styles.js";
import type { ListPaneHeaderProps } from "./types.js";

export const ListPaneHeader = ({
  labels,
  testIds,
  filterPlaceholder,
  filterValue,
  onFilterChange,
  sort,
  sortOptions,
  onSortChange,
  sortDisabled,
  count,
  countKind,
}: ListPaneHeaderProps) => (
  <div style={listPaneHeaderStyle}>
    <TextField
      type="search"
      label={
        <VisuallyHidden>
          <Text variant="caption" textId={labels.filter} />
        </VisuallyHidden>
      }
      placeholder={filterPlaceholder}
      value={filterValue}
      onChange={(event) => onFilterChange(event.target.value)}
      leading={<MaterialIcon name="filter_list" size="18px" color={cssVar("color-muted")} />}
      data-testid={testIds.filter}
    />
    <div style={listPaneHeaderSortRowStyle}>
      <div style={listPaneHeaderSortControlStyle}>
        <Text variant="caption" textId={labels.sort} />
        <Select
          labelTextId={labels.sort}
          variant="default"
          value={sort}
          disabled={sortDisabled}
          onChange={(event) => onSortChange(event.target.value)}
          options={sortOptions}
          data-testid={testIds.sort}
        />
      </div>
      {count === null ? null : (
        <Text
          variant="caption"
          textId={countKind === "items" ? labels.itemCount : labels.resultCount}
          values={{ count }}
          aria-live="polite"
          data-testid={testIds.count}
        />
      )}
    </div>
  </div>
);
