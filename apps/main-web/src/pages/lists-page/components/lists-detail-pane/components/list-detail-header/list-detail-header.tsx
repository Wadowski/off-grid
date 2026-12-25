// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { IconTile, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { ListRenameButton } from "../../../list-rename-button/list-rename-button.js";
import { ListDetailProgress } from "../list-detail-progress/list-detail-progress.js";
import {
  listDetailHeaderStyle,
  listDetailHeadingStyle,
  listDetailMetaStyle,
  listDetailTitleRowStyle,
} from "./styles.js";
import type { ListDetailHeaderProps } from "./types.js";
import { MentionedText } from "../../../../../../mentions/components/mentioned-text/mentioned-text.js";

export const ListDetailHeader = ({
  title,
  mentions,
  listType,
  spaceName,
  doneCount,
  totalCount,
  viewOnly = false,
  actions,
  onRename,
}: ListDetailHeaderProps) => (
  <header data-testid="list-detail-header" style={listDetailHeaderStyle}>
    <div style={listDetailTitleRowStyle}>
      <IconTile
        size="2.5rem"
        background={cssVar("color-accent-soft")}
        color={cssVar("color-primary")}
      >
        <MaterialIcon
          name={listType === "shopping" ? "shopping_cart" : "checklist"}
          size="1.25rem"
          color="currentColor"
        />
      </IconTile>
      <div style={listDetailHeadingStyle}>
        {title.length === 0 ? (
          <Text variant="heading" textId="lists.list.untitled" />
        ) : (
          <Text variant="heading">
            <MentionedText text={title} mentions={mentions} />
          </Text>
        )}
        <div className="og-meta-list" style={listDetailMetaStyle}>
          <Text
            variant="caption"
            textId={listType === "shopping" ? "lists.rail.shopping" : "lists.rail.general"}
          />
          {spaceName === null ? null : <Text variant="caption" value={spaceName} />}
          {viewOnly ? <Text variant="caption" textId="lists.shared.viewOnly" /> : null}
        </div>
      </div>
      {onRename === undefined ? null : <ListRenameButton onClick={onRename} />}
      {actions}
    </div>
    {totalCount === 0 ? null : (
      <ListDetailProgress listType={listType} doneCount={doneCount} totalCount={totalCount} />
    )}
  </header>
);
