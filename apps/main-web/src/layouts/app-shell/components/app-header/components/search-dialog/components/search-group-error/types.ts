// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchSourceId } from "../../../../../../../../global-search/types.js";

export type SearchGroupErrorProps = {
  readonly sourceId: SearchSourceId;
  readonly onRetry: () => void;
};
