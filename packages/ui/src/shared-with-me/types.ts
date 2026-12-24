// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

export type SharedWithMeStatus = "loading" | "ready" | "failed";

export type SharedWithMeItem = {
  readonly id: string;
  readonly title: string;
};

export type SharedWithMeGroup = {
  readonly sharedByUserId: string;
  readonly sharedByDisplayName: string;
  readonly items: readonly SharedWithMeItem[];
};

export type SharedWithMeLabels = {
  readonly heading: ParseKeys;
  readonly countTextId: ParseKeys;
  readonly loadFailed: ParseKeys;
  readonly emptyTitle: ParseKeys;
  readonly emptyHint: ParseKeys;
  readonly groupLabel: (name: string) => string;
};

export type SharedWithMeTestIds = {
  readonly section: string;
  readonly error: string;
  readonly empty: string;
  readonly skeleton: string;
  readonly sharer: string;
};

export type SharedWithMeRenderItem = (sharedByUserId: string, item: SharedWithMeItem) => ReactNode;

export type SharedWithMeSectionProps = {
  readonly compactEmpty?: boolean;
  readonly labels: SharedWithMeLabels;
  readonly testIds: SharedWithMeTestIds;
  readonly status: SharedWithMeStatus;
  readonly groups: readonly SharedWithMeGroup[];
  readonly count: number;
  readonly onRetry: () => void;
  readonly renderItem: SharedWithMeRenderItem;
};

export type SharerGroupProps = {
  readonly groupLabel: (name: string) => string;
  readonly testId: string;
  readonly group: SharedWithMeGroup;
  readonly index: number;
  readonly renderItem: SharedWithMeRenderItem;
};

export type SharedSectionSkeletonProps = {
  readonly testId: string;
};
