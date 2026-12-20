// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { CSSProperties, ReactNode } from "react";

export type ListCardLabels = {
  readonly fallbackLabel: ParseKeys;
  readonly untitled: ParseKeys;
  readonly progress: ParseKeys;
  readonly shared: ParseKeys;
};

export type ListCardTestIds = {
  readonly card: string;
  readonly label: string;
  readonly time: string;
  readonly title: string;
  readonly excerpt: string;
  readonly progress: string;
  readonly tags: string;
  readonly shared: string;
};

export type ListCardProgress = {
  readonly done: number;
  readonly total: number;
  readonly label: string;
};

export type ListCardLinkRenderProps = {
  readonly style: CSSProperties;
  readonly "aria-current": "true" | undefined;
  readonly "data-testid": string;
  readonly children: ReactNode;
};

export type ListCardProps = {
  readonly labels: ListCardLabels;
  readonly testIds: ListCardTestIds;
  readonly to: string;
  readonly selected: boolean;
  readonly label: string | null;
  readonly timeLabel: string;
  readonly title: string;
  readonly untitled: boolean;
  readonly excerpt: string;
  readonly pinned: boolean;
  readonly progress: ListCardProgress | null;
  readonly tags: readonly string[];
  readonly shared: boolean;
  readonly badges?: ReactNode;
  readonly actions: ReactNode;
  readonly renderLink: (to: string, props: ListCardLinkRenderProps) => ReactNode;
};
