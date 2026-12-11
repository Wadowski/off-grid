// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerMessageTextId } from "../../types.js";

export type LinkPickerLoadMoreProps = {
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly loadFailedTextId: LinkPickerMessageTextId;
  readonly loadMore: () => Promise<void>;
};
