// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../../../text/text.js";
import {
  sharerDotStyle,
  sharerGroupStyle,
  sharerHeaderStyle,
  sharerNoteListStyle,
} from "./styles.js";
import type { SharerGroupProps } from "../../types.js";

export const SharerGroup = ({ groupLabel, testId, group, index, renderItem }: SharerGroupProps) => (
  <div style={sharerGroupStyle} data-testid={testId}>
    <div style={sharerHeaderStyle}>
      <span aria-hidden="true" style={sharerDotStyle(index)} />
      <Text variant="label" element="span" value={group.sharedByDisplayName} />
      <Text variant="caption" element="span" value={String(group.items.length)} />
    </div>
    <ul aria-label={groupLabel(group.sharedByDisplayName)} style={sharerNoteListStyle}>
      {group.items.map((item) => (
        <li key={item.id}>{renderItem(group.sharedByUserId, item)}</li>
      ))}
    </ul>
  </div>
);
