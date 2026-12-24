// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Select } from "../../../select/select.js";
import { Text } from "../../../text/text.js";
import { TextField } from "../../../text-field/text-field.js";
import { VisuallyHidden } from "../../../visually-hidden/visually-hidden.js";
import {
  listPaneHeaderFilterStyle,
  listPaneHeaderSortControlStyle,
  listPaneHeaderTitleRowStyle,
  listPaneHeaderTitleStyle,
  listPaneHeaderToolsStyle,
  listPaneHeaderSortRowStyle,
  listPaneHeaderStyle,
} from "./styles.js";
import type { ListPaneHeaderProps } from "./types.js";

export const ListPaneHeader = ({
  heading,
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
}: ListPaneHeaderProps) => {
  const filter = (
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
  );
  const select = (
    <Select
      labelTextId={labels.sort}
      variant="default"
      value={sort}
      disabled={sortDisabled}
      onChange={(event) => onSortChange(event.target.value)}
      options={sortOptions}
      data-testid={testIds.sort}
    />
  );
  const countText =
    count === null ? null : (
      <Text
        variant="caption"
        textId={countKind === "items" ? labels.itemCount : labels.resultCount}
        values={{ count }}
        aria-live="polite"
        data-testid={testIds.count}
      />
    );
  if (heading === undefined) {
    return (
      <div style={listPaneHeaderStyle}>
        {filter}
        <div style={listPaneHeaderSortRowStyle}>
          <div style={listPaneHeaderSortControlStyle}>
            <Text variant="caption" textId={labels.sort} />
            {select}
          </div>
          {countText}
        </div>
      </div>
    );
  }
  return (
    <div style={listPaneHeaderStyle}>
      <div style={listPaneHeaderTitleRowStyle}>
        <div style={listPaneHeaderTitleStyle}>
          {heading.title}
          {countText}
        </div>
        {heading.action}
      </div>
      <div style={listPaneHeaderToolsStyle}>
        <div style={listPaneHeaderFilterStyle}>{filter}</div>
        {select}
      </div>
    </div>
  );
};
