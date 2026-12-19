// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type MobileListTagCount = {
  readonly tag: string;
  readonly count: number;
};

export type MobileListTagPillsProps = {
  readonly testId: string;
  readonly pillTestIdPrefix: string;
  readonly tags: readonly MobileListTagCount[];
  readonly selectedTags: readonly string[];
  readonly onToggle: (tag: string) => void;
};
