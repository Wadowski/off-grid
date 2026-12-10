// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchResultItem } from "../../../../../../../../global-search/types.js";

export type SearchResultRowProps = {
  readonly id: string;
  readonly item: SearchResultItem;
  readonly highlighted: boolean;
  readonly onOpen: (item: SearchResultItem) => void;
};
