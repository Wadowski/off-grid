// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type VersionHistoryEntry = {
  readonly id: string;
  readonly number: number;
  readonly publishedAtLabel: string;
  readonly isCurrent: boolean;
};

export type VersionRowProps = {
  readonly version: VersionHistoryEntry;
};

export type VersionHistoryProps = {
  readonly versions: readonly VersionHistoryEntry[];
};
