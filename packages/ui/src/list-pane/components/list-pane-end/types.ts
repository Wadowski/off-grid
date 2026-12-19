// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type ListPaneEndLabels = {
  readonly loadingMore: ParseKeys;
  readonly loadMoreFailed: ParseKeys;
  readonly loadMore: ParseKeys;
  readonly retry: ParseKeys;
};

export type ListPaneEndTestIds = {
  readonly loadingMore: string;
  readonly end: string;
  readonly retry: string;
};

export type ListPaneEndProps = {
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly onLoadMore: () => void;
  readonly labels: ListPaneEndLabels;
  readonly testIds: ListPaneEndTestIds;
};
