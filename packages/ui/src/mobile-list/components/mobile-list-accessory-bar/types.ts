// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListAccessoryBarLabels = {
  readonly count: ParseKeys;
  readonly compose: ParseKeys;
};

export type MobileListAccessoryBarTestIds = {
  readonly bar: string;
  readonly count: string;
  readonly compose: string;
};

export type MobileListAccessoryBarProps = {
  readonly labels: MobileListAccessoryBarLabels;
  readonly testIds: MobileListAccessoryBarTestIds;
  readonly count: number;
  readonly composeTextId?: ParseKeys;
  readonly composable: boolean;
  readonly composing: boolean;
  readonly bottomOffset: string;
  readonly onCompose: () => void;
};
