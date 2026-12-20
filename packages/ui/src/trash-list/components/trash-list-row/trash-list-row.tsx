// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { Text } from "../../../text/text.js";
import { trashListRowActionsStyle, trashListRowStyle } from "./styles.js";
import type { TrashListRowProps } from "./types.js";

export const TrashListRow = ({
  labels,
  testIds,
  title,
  deletedLabel,
  busy,
  onRestore,
  onPurge,
}: TrashListRowProps) => (
  <li style={trashListRowStyle} data-testid={testIds.row}>
    {title.trim().length === 0 ? (
      <Text variant="subheading" textId={labels.untitled} />
    ) : (
      <Text variant="subheading" value={title} />
    )}
    <Text variant="caption" textId={labels.deletedOn} values={{ date: deletedLabel }} />
    <div style={trashListRowActionsStyle}>
      <Button variant="secondary" disabled={busy} onClick={onRestore} data-testid={testIds.restore}>
        <Text variant="action" textId={labels.restore} />
      </Button>
      {onPurge === undefined || labels.deleteForGood === undefined ? null : (
        <Button variant="danger" disabled={busy} onClick={onPurge} data-testid={testIds.purge}>
          <Text variant="action" textId={labels.deleteForGood} />
        </Button>
      )}
    </div>
  </li>
);
