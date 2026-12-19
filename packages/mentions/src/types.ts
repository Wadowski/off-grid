// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export interface MentionCandidate {
  readonly userId: string;
  readonly displayName: string;
}

export type Fence = { readonly char: string; readonly length: number };
