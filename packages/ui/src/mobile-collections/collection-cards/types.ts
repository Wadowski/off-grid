// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { MobileListRenderLink } from "../../mobile-list/types.js";

export type MobileCollectionCard = {
  readonly key: string;
  readonly to: string;
  readonly icon: string;
  readonly count: number;
  readonly label: ReactNode;
  readonly testId: string;
};

export type CollectionCardsProps = {
  readonly cards: readonly MobileCollectionCard[];
  readonly renderLink: MobileListRenderLink;
};
