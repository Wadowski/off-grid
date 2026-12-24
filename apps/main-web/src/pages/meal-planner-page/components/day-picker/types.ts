// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type DayPickerProps = {
  readonly days: readonly string[];
  readonly selected: string;
  readonly onSelect: (date: string) => void;
};
