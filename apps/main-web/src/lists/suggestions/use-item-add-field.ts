// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { optionElementId } from "@offgrid/ui";
import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { useMentionInput } from "../../mentions/use-mention-input.js";
import { toListItemText } from "../items/to-list-item-text.js";
import { useListMentionables } from "../mentions/use-list-mentionables.js";
import { handleSuggestionKeyDown } from "./handle-suggestion-key-down.js";
import { toSuggestionView } from "./to-suggestion-view.js";
import { useItemSuggestions } from "./use-item-suggestions.js";
import type { UseItemAddFieldOptions } from "./types.js";

export const useItemAddField = ({ listId, listType, onAdd }: UseItemAddFieldOptions) => {
  const listboxId = useId();
  const labelId = useId();
  const [text, setText] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const pendingTextsRef = useRef(new Set<string>());
  const suggestions = useItemSuggestions(listId, text);
  const mentionables = useListMentionables(listId);
  const changeText = (next: string): void => {
    setText(next);
    setHighlightedIndex(0);
    setDismissed(false);
  };
  const mention = useMentionInput({ value: text, onChange: changeText, mentionables });
  const { view, current } = toSuggestionView({
    ...suggestions,
    dismissed: dismissed || mention.isOpen,
  });
  const itemCount = view.kind === "list" ? view.items.length : 0;
  const activeIndex = current && itemCount > 0 ? Math.min(highlightedIndex, itemCount - 1) : -1;
  const isAddable = toListItemText(text) !== null;
  const isTooLong = !isAddable && text.trim().length > 0;

  const add = async (itemText: string): Promise<void> => {
    if (pendingTextsRef.current.has(itemText)) {
      return;
    }
    pendingTextsRef.current.add(itemText);
    const submitted = text;
    const added = await onAdd(itemText);
    pendingTextsRef.current.delete(itemText);
    if (added) {
      setText((latest) => (latest === submitted ? "" : latest));
    }
  };

  const addTyped = (): void => {
    if (isAddable) {
      void add(text);
    }
  };

  const pick = (index: number): void => {
    const item = view.kind === "list" ? view.items[index] : undefined;
    if (item !== undefined) {
      void add(item.label);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (mention.handleKeyDown(event)) {
      return;
    }
    const handled = handleSuggestionKeyDown(event, {
      isOpen: view.kind !== "closed",
      activeIndex,
      moveHighlight: (step) => setHighlightedIndex((activeIndex + step + itemCount) % itemCount),
      pickHighlighted: () => pick(activeIndex),
      dismiss: () => setDismissed(true),
    });
    if (handled) {
      return;
    }
    if (event.key === "Escape") {
      changeText("");
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      addTyped();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setDismissed(true);
    }
  };

  const suggestionCombobox = {
    "aria-expanded": view.kind === "list",
    "aria-controls": view.kind === "list" ? listboxId : undefined,
    "aria-activedescendant": activeIndex < 0 ? undefined : optionElementId(listboxId, activeIndex),
  };

  return {
    text,
    isTooLong,
    handleBlur,
    addTyped,
    inputProps: {
      ...mention.inputProps,
      value: text,
      ...(mention.isOpen ? {} : suggestionCombobox),
      onKeyDown: handleKeyDown,
    },
    mentionPicker: mention.picker,
    picker: { listType, view, listboxId, labelId, activeIndex, onPick: pick },
  };
};
