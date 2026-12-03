// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type TabLabelProps = {
  readonly textId: "files.details.tabs.links" | "files.details.tabs.activity";
  readonly count: number | null;
  readonly countTestId: string;
};
