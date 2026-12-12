// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, VisuallyHidden } from "@offgrid/ui";
import { MentionPickerList } from "./components/mention-picker-list/mention-picker-list.js";
import { mentionPickerStyle } from "./styles.js";
import type { MentionPickerProps } from "./types.js";

export const MentionPicker = ({
  view,
  listId,
  labelId,
  activeIndex,
  placement,
  bottomOffset,
  onPick,
}: MentionPickerProps) => (
  <>
    <VisuallyHidden>
      <span aria-live="polite">
        {view.kind === "list" ? (
          <Text
            variant="caption"
            textId="notes.editor.mentions.resultCount"
            values={{ count: view.items.length }}
          />
        ) : null}
      </span>
    </VisuallyHidden>
    {view.kind === "closed" ? null : (
      <div style={mentionPickerStyle(placement, bottomOffset)} data-testid="mention-picker">
        <Text
          variant="caption"
          element="span"
          id={labelId}
          textId="notes.editor.mentions.listLabel"
        />
        <MentionPickerList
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
