// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListFiltersButtonProps = {
  readonly labelTextId: ParseKeys;
  readonly testId: string;
  readonly active: boolean;
  readonly onClick: () => void;
};
