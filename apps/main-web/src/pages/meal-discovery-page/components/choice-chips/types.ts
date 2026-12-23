// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ChoiceChip = {
  readonly code: string;
  readonly label: string;
};

export type ChoiceChipsProps = {
  readonly choices: readonly ChoiceChip[];
  readonly selected: readonly string[];
  readonly onToggle: (code: string) => void;
};
