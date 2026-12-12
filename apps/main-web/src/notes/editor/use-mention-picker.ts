// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useId, useState } from "react";
import { optionElementId } from "@offgrid/ui";
import type {
  MentionCombobox,
  MentionPickerControls,
  MentionQuery,
  UseMentionPickerOptions,
} from "../types.js";
import { applyMentionPick } from "./apply-mention-pick.js";
import { findMentionQuery } from "./find-mention-query.js";
import { toMentionPickerView } from "./to-mention-picker-view.js";

export const useMentionPicker = ({
  enabled,
  content,
  mentionables,
  textareaRef,
  commitTextResult,
}: UseMentionPickerOptions) => {
  const listId = useId();
  const labelId = useId();
  const [query, setQuery] = useState<MentionQuery | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const view = toMentionPickerView(query, mentionables, enabled);
  const itemCount = view.kind === "list" ? view.items.length : 0;
  const activeIndex = Math.min(highlightedIndex, Math.max(itemCount - 1, 0));

  const close = (): void => setQuery(null);

  const syncWithText = (text: string): void => {
    const caret = textareaRef.current?.selectionEnd ?? null;
    const next = enabled && caret !== null ? findMentionQuery(text, caret) : null;
    if (next === null) {
      setQuery(null);
      return;
    }
    if (query === null) {
      mentionables.refreshIfStale();
    }
    if (query === null || next.start !== query.start || next.query !== query.query) {
      setHighlightedIndex(0);
    }
    setQuery(next);
  };

  const pick = (index: number): void => {
    const item = view.kind === "list" ? view.items[index] : undefined;
    if (query === null || item === undefined) {
      return;
    }
    commitTextResult(applyMentionPick(content, query, item.person.displayName));
    setQuery(null);
  };

  const moveHighlight = (step: number): void => {
    if (itemCount > 0) {
      setHighlightedIndex((activeIndex + step + itemCount) % itemCount);
    }
  };

  const controls: MentionPickerControls = {
    isOpen: view.kind !== "closed",
    itemCount,
    moveHighlight,
    pickHighlighted: () => pick(activeIndex),
    close,
  };

  const combobox: MentionCombobox = {
    expanded: view.kind === "list",
    listId,
    activeOptionId: view.kind === "list" ? optionElementId(listId, activeIndex) : undefined,
  };

  return { view, labelId, activeIndex, controls, combobox, syncWithText, pick, close };
};
