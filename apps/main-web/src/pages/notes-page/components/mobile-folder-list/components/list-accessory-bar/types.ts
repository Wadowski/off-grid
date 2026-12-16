// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListAccessoryBarProps = {
  readonly count: number;
  readonly composable: boolean;
  readonly composing: boolean;
  readonly onCompose: () => void;
};
