// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { SuggestionPickerViewModel } from "@offgrid/ui";
import type { KeyboardEvent } from "react";

export type ItemSuggestion = {
  readonly text: string;
  readonly useCount: number;
};

export type ItemSuggestionResult = {
  readonly listId: string;
  readonly query: string;
  readonly items: readonly ItemSuggestion[];
};

export type ItemSuggestionState = {
  readonly query: string;
  readonly allowed: boolean;
  readonly result: ItemSuggestionResult | null;
};

export type SuggestionViewInput = ItemSuggestionState & {
  readonly dismissed: boolean;
};

export type SuggestionView = {
  readonly view: SuggestionPickerViewModel;
  readonly current: boolean;
};

export type SuggestionKeyControls = {
  readonly isOpen: boolean;
  readonly activeIndex: number;
  readonly moveHighlight: (step: number) => void;
  readonly pickHighlighted: () => void;
  readonly dismiss: () => void;
};

export type SuggestionKeyDownEvent = Pick<
  KeyboardEvent<HTMLInputElement>,
  "key" | "preventDefault" | "stopPropagation"
>;

export type UseItemAddFieldOptions = {
  readonly listId: string;
  readonly listType: ListType;
  readonly onAdd: (text: string) => boolean | Promise<boolean>;
};
