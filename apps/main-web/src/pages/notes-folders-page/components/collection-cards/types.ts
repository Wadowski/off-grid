// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { OwnerCounts } from "../../../../notes/types.js";

export type CollectionCardsProps = {
  readonly counts: OwnerCounts;
  readonly todoCount: number;
};
