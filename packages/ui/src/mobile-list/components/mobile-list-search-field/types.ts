// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListSearchFieldLabels = {
  readonly searchLabel: ParseKeys;
  readonly clear: ParseKeys;
};

export type MobileListSearchFieldTestIds = {
  readonly input: string;
  readonly clear: string;
};

export type MobileListSearchFieldProps = {
  readonly labels: MobileListSearchFieldLabels;
  readonly testIds: MobileListSearchFieldTestIds;
  readonly value: string;
  readonly maxLength: number;
  readonly placeholder: string;
  readonly onChange: (value: string) => void;
};
