// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactElement, ReactNode } from "react";
import type { ListCardLinkRenderProps, ListCardProgress } from "../list-card/types.js";

export type ListSummaryCardTestIds = {
  readonly card: string;
  readonly title: string;
  readonly time: string;
  readonly progress: string;
  readonly shared: string;
};

export type ListSummaryCardProps = {
  readonly testIds: ListSummaryCardTestIds;
  readonly to: string;
  readonly selected: boolean;
  readonly icon: string;
  readonly title: string;
  readonly titleContent?: ReactElement;
  readonly untitledTextId: ParseKeys;
  readonly meta: ReactNode;
  readonly timeLabel: string;
  readonly progress: ListCardProgress | null;
  readonly sharedTextId: ParseKeys | null;
  readonly renderLink: (to: string, linkProps: ListCardLinkRenderProps) => ReactNode;
};
