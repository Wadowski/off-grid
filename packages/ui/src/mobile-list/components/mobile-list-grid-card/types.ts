// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { MobileListRenderLink } from "../../types.js";

export type MobileListGridCardLabels = {
  readonly untitled: ParseKeys;
};

export type MobileListGridCardProps = {
  readonly labels: MobileListGridCardLabels;
  readonly testId: string;
  readonly to: string;
  readonly title: string;
  readonly excerpt: string;
  readonly progress: ReactNode;
  readonly dateLabel: string;
  readonly shared: boolean;
  readonly pinned?: boolean;
  readonly actions: ReactNode;
  readonly renderLink: MobileListRenderLink;
};
