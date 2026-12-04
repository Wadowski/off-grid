// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type IdentifiedItem = {
  readonly id: string;
};

export type ExitingItem<Item extends IdentifiedItem> = Item & {
  readonly exiting: boolean;
};
