// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

export type SuggestionPickerPlacement = "desktop" | "phone";

export type SuggestionMatch = {
  readonly start: number;
  readonly end: number;
};

export type SuggestionPickerItem = {
  readonly key: string;
  readonly label: string;
  readonly match: SuggestionMatch | null;
  readonly useCount: number;
};

export type SuggestionPickerViewModel =
  | { readonly kind: "closed" }
  | { readonly kind: "loading" }
  | { readonly kind: "list"; readonly items: readonly SuggestionPickerItem[] };

export type SuggestionPickerHint = {
  readonly keyTextIds: readonly ParseKeys[];
  readonly textId: ParseKeys;
};

export type SuggestionPickerLabels = {
  readonly heading: ParseKeys;
  readonly loading: ParseKeys;
  readonly resultCount: ParseKeys;
  readonly useCount: ParseKeys;
  readonly footerNote: ParseKeys;
  readonly hints: readonly SuggestionPickerHint[];
};

export type SuggestionPickerTestIds = {
  readonly picker: string;
  readonly list: string;
};

export type SuggestionPickerProps = {
  readonly labels: SuggestionPickerLabels;
  readonly testIds: SuggestionPickerTestIds;
  readonly view: SuggestionPickerViewModel;
  readonly listboxId: string;
  readonly labelId: string;
  readonly activeIndex: number;
  readonly placement: SuggestionPickerPlacement;
  readonly scrollMarginBottom?: string;
  readonly action?: ReactNode;
  readonly onPick: (index: number) => void;
};

export type ToSuggestionOptionsInput = {
  readonly items: readonly SuggestionPickerItem[];
  readonly useCountTextId: ParseKeys;
};
