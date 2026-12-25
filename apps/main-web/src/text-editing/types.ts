// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type TextSelection = {
  readonly start: number;
  readonly end: number;
};

export type TextChangeResult = {
  readonly content: string;
  readonly selection: TextSelection;
};

export type Fence = { readonly char: string; readonly length: number };
