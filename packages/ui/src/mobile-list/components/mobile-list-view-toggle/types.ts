// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListViewOption<Value extends string> = {
  readonly value: Value;
  readonly icon: string;
  readonly ariaLabelTextId: ParseKeys;
};

export type MobileListViewToggleProps<Value extends string> = {
  readonly labelTextId: ParseKeys;
  readonly options: readonly MobileListViewOption<Value>[];
  readonly value: Value;
  readonly onChange: (value: Value) => void;
};
