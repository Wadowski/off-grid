// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MentionPickerPlacement = "desktop" | "phone";

export type MentionPickerAnchor = "editor" | "field" | "flow";

export type MentionPickerItem = {
  readonly key: string;
  readonly label: string;
  readonly ambiguous: boolean;
};

export type MentionPickerViewModel =
  | { readonly kind: "closed" }
  | { readonly kind: "loading" }
  | { readonly kind: "noOne" }
  | { readonly kind: "list"; readonly items: readonly MentionPickerItem[] };

export type MentionPickerLabels = {
  readonly listLabel: ParseKeys;
  readonly resultCount: ParseKeys;
  readonly ambiguous: ParseKeys;
  readonly loading: ParseKeys;
  readonly noOne: ParseKeys;
};

export type MentionPickerTestIds = {
  readonly picker: string;
  readonly list: string;
};

export type MentionPickerProps = {
  readonly labels: MentionPickerLabels;
  readonly testIds: MentionPickerTestIds;
  readonly view: MentionPickerViewModel;
  readonly listId: string;
  readonly labelId: string;
  readonly activeIndex: number;
  readonly placement: MentionPickerPlacement;
  readonly bottomOffset?: string;
  readonly anchor?: MentionPickerAnchor;
  readonly onPick: (index: number) => void;
};
