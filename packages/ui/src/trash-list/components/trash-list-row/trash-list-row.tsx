// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { cssVar } from "../../../css-var.js";
import { IconTile } from "../../../icon-tile/icon-tile.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import {
  trashListRowActionsStyle,
  trashListRowCompactStyle,
  trashListRowCompactTextStyle,
  trashListRowStyle,
  trashListRowTileSize,
} from "./styles.js";
import type { TrashListRowProps } from "./types.js";

export const TrashListRow = ({
  labels,
  testIds,
  title,
  deletedLabel,
  icon,
  busy,
  onRestore,
  onPurge,
}: TrashListRowProps) => {
  const heading =
    title.trim().length === 0 ? (
      <Text variant="subheading" textId={labels.untitled} />
    ) : (
      <Text variant="subheading" value={title} />
    );
  const deleted = (
    <Text variant="caption" textId={labels.deletedOn} values={{ date: deletedLabel }} />
  );
  const restore = (
    <Button variant="secondary" disabled={busy} onClick={onRestore} data-testid={testIds.restore}>
      <Text variant="action" textId={labels.restore} />
    </Button>
  );
  const purge =
    onPurge === undefined || labels.deleteForGood === undefined ? null : (
      <Button
        variant="danger"
        size={icon === undefined ? "medium" : "icon"}
        ariaLabelTextId={icon === undefined ? undefined : labels.deleteForGood}
        disabled={busy}
        onClick={onPurge}
        data-testid={testIds.purge}
      >
        {icon === undefined ? (
          <Text variant="action" textId={labels.deleteForGood} />
        ) : (
          <MaterialIcon name="delete_forever" size="20px" color="currentColor" />
        )}
      </Button>
    );
  if (icon === undefined) {
    return (
      <li style={trashListRowStyle} data-testid={testIds.row}>
        {heading}
        {deleted}
        <div style={trashListRowActionsStyle}>
          {restore}
          {purge}
        </div>
      </li>
    );
  }
  return (
    <li style={trashListRowCompactStyle} data-testid={testIds.row}>
      <IconTile
        size={trashListRowTileSize}
        background={cssVar("color-accent-soft")}
        color={cssVar("color-accent")}
      >
        <MaterialIcon name={icon} size="18px" color="currentColor" />
      </IconTile>
      <div style={trashListRowCompactTextStyle}>
        {heading}
        {deleted}
      </div>
      <div style={trashListRowActionsStyle}>
        {restore}
        {purge}
      </div>
    </li>
  );
};
