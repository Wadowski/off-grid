// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MentionPickerList } from "./components/mention-picker-list/mention-picker-list.js";
import { Text } from "../text/text.js";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.js";
import { mentionPickerStyle } from "./styles.js";
import type { MentionPickerProps } from "./types.js";

export const MentionPicker = ({
  labels,
  testIds,
  view,
  listId,
  labelId,
  activeIndex,
  placement,
  bottomOffset = "0",
  anchor = "editor",
  onPick,
}: MentionPickerProps) => (
  <>
    <VisuallyHidden>
      <span aria-live="polite">
        {view.kind === "list" ? (
          <Text
            variant="caption"
            textId={labels.resultCount}
            values={{ count: view.items.length }}
          />
        ) : null}
      </span>
    </VisuallyHidden>
    {view.kind === "closed" ? null : (
      <div style={mentionPickerStyle(anchor, placement, bottomOffset)} data-testid={testIds.picker}>
        <Text variant="caption" element="span" id={labelId} textId={labels.listLabel} />
        <MentionPickerList
          labels={labels}
          testId={testIds.list}
          view={view}
          listId={listId}
          labelId={labelId}
          activeIndex={activeIndex}
          placement={placement}
          onPick={onPick}
        />
      </div>
    )}
  </>
);
