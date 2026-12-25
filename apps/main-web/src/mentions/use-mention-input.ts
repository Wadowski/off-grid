// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLayoutEffect, useRef, type KeyboardEvent, type SyntheticEvent } from "react";
import { handleMentionKeyDown } from "./handle-mention-key-down.js";
import type { UseMentionInputOptions } from "./types.js";
import { useMentionPicker } from "./use-mention-picker.js";

export const useMentionInput = ({ value, onChange, mentionables }: UseMentionInputOptions) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pendingCaretRef = useRef<number | null>(null);
  const mention = useMentionPicker({
    enabled: true,
    content: value,
    mentionables,
    textareaRef: inputRef,
    commitTextResult: (result) => {
      pendingCaretRef.current = result.selection.start;
      onChange(result.content);
    },
  });

  useLayoutEffect(() => {
    const caret = pendingCaretRef.current;
    if (caret === null || inputRef.current === null) {
      return;
    }
    pendingCaretRef.current = null;
    inputRef.current.focus();
    inputRef.current.setSelectionRange(caret, caret);
  }, [value]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): boolean =>
    event.nativeEvent.isComposing || handleMentionKeyDown(event, mention.controls);

  return {
    handleKeyDown,
    close: mention.close,
    isOpen: mention.view.kind !== "closed",
    inputProps: {
      ref: inputRef,
      role: "combobox",
      autoComplete: "off",
      "aria-autocomplete": "list" as const,
      "aria-expanded": mention.combobox.expanded,
      "aria-controls": mention.combobox.expanded ? mention.combobox.listId : undefined,
      "aria-activedescendant": mention.combobox.activeOptionId,
      onChange: (event: { target: { value: string } }) => {
        onChange(event.target.value);
        mention.syncWithText(event.target.value);
      },
      onSelect: (event: SyntheticEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        if (input.selectionStart === input.selectionEnd) {
          mention.syncWithText(input.value);
        }
      },
      onBlur: () => mention.close(),
    },
    picker: {
      view: mention.view,
      listId: mention.combobox.listId,
      labelId: mention.labelId,
      activeIndex: mention.activeIndex,
      onPick: mention.pick,
    },
  };
};
