// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LIST_ITEM_TEXT_MAX_LENGTH } from "@offgrid/contracts";
import { optionElementId } from "@offgrid/ui";
import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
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
  const { view, current } = toSuggestionView({ ...suggestions, dismissed });
  const itemCount = view.kind === "list" ? view.items.length : 0;
  const activeIndex = current && itemCount > 0 ? Math.min(highlightedIndex, itemCount - 1) : -1;
  const trimmedLength = text.trim().length;
  const isTooLong = trimmedLength > LIST_ITEM_TEXT_MAX_LENGTH;

  const changeText = (next: string): void => {
    setText(next);
    setHighlightedIndex(0);
    setDismissed(false);
  };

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
    if (trimmedLength > 0 && !isTooLong) {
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
    if (event.nativeEvent.isComposing) {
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

  return {
    text,
    isTooLong,
    handleBlur,
    addTyped,
    inputProps: {
      value: text,
      role: "combobox",
      autoComplete: "off",
      "aria-autocomplete": "list" as const,
      "aria-expanded": view.kind === "list",
      "aria-controls": view.kind === "list" ? listboxId : undefined,
      "aria-activedescendant":
        activeIndex < 0 ? undefined : optionElementId(listboxId, activeIndex),
      onChange: (event: { target: { value: string } }) => changeText(event.target.value),
      onKeyDown: handleKeyDown,
    },
    picker: { listType, view, listId: listboxId, labelId, activeIndex, onPick: pick },
  };
};
