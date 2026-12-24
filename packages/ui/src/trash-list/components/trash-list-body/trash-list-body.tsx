// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { TrashListRow } from "../trash-list-row/trash-list-row.js";
import { trashListBodyStyle } from "./styles.js";
import type { TrashListBodyProps } from "./types.js";

export const TrashListBody = ({
  labels,
  testIds,
  items,
  icon,
  busy,
  onRestore,
  onPurge,
}: TrashListBodyProps) => (
  <ul style={trashListBodyStyle}>
    {items.map((item) => (
      <TrashListRow
        key={item.id}
        labels={labels}
        testIds={testIds}
        title={item.title}
        deletedLabel={item.deletedLabel}
        icon={icon}
        busy={busy}
        onRestore={() => onRestore(item.id)}
        onPurge={onPurge === undefined ? undefined : () => onPurge(item.id)}
      />
    ))}
  </ul>
);
