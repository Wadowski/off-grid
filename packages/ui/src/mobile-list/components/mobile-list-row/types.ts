// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { MobileListRenderLink } from "../../types.js";

export type MobileListRowLabels = {
  readonly untitled: ParseKeys;
};

export type MobileListRowTestIds = {
  readonly row: string;
  readonly date: string;
};

export type MobileListRowProps = {
  readonly labels: MobileListRowLabels;
  readonly testIds: MobileListRowTestIds;
  readonly to: string;
  readonly title: string;
  readonly dateLabel: string;
  readonly excerpt: string;
  readonly tags: readonly string[];
  readonly shared: boolean;
  readonly actions: ReactNode;
  readonly renderLink: MobileListRenderLink;
};
