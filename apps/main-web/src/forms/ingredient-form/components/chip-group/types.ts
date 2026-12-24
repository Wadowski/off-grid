// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { NamedCode } from "../../../../food/types.js";

export type ChipGroupProps = {
  readonly headingTextId: ParseKeys;
  readonly items: readonly NamedCode[];
  readonly selectedCodes: readonly string[];
  readonly onToggle: (code: string) => void;
  readonly testIdPrefix: string;
};
