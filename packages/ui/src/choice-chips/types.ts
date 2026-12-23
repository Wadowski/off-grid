// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { TextValues } from "../text/types.js";

type ChoiceChipContent =
  | { readonly label: string; readonly textId?: never; readonly values?: never }
  | { readonly textId: ParseKeys; readonly values?: TextValues; readonly label?: never };

export type ChoiceChip = { readonly code: string } & ChoiceChipContent;

export type ChoiceChipsProps = {
  readonly choices: readonly ChoiceChip[];
  readonly selected: readonly string[];
  readonly onToggle: (code: string) => void;
  readonly testIdPrefix?: string;
};
