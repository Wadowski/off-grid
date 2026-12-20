// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type CheckboxGroupItem = {
  readonly code: string;
  readonly name: string;
};

export type CheckboxGroupProps = {
  readonly headingTextId: ParseKeys;
  readonly items: readonly CheckboxGroupItem[];
  readonly selectedCodes: readonly string[];
  readonly onToggle: (code: string) => void;
  readonly testIdPrefix: string;
};
