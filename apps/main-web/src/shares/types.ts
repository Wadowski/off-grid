// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ShareEntry, ShareLevel, ShareTarget } from "@offgrid/ui";

export type ShareErrorTextIds = {
  readonly refused: ParseKeys;
  readonly forbidden: ParseKeys;
  readonly notFound: ParseKeys;
  readonly saveFailed: ParseKeys;
};

export type ShareLoaders = {
  readonly listShares: (
    resourceId: string,
    familyId: string | undefined,
  ) => Promise<{ readonly shares: readonly ShareEntry[] }>;
  readonly shareResource: (
    resourceId: string,
    userId: string,
    level: ShareLevel,
    familyId: string | undefined,
  ) => Promise<unknown>;
  readonly changeShare: (
    resourceId: string,
    userId: string,
    level: ShareLevel,
    familyId: string | undefined,
  ) => Promise<unknown>;
  readonly removeShare: (
    resourceId: string,
    userId: string,
    familyId: string | undefined,
  ) => Promise<void>;
};

export type ShareTargetQuery = {
  readonly query: string | undefined;
  readonly cursor: string | undefined;
  readonly limit: number;
};

export type ShareTargetPage = {
  readonly users: readonly ShareTarget[];
  readonly nextCursor: string | null;
};

export type ShareTargetLoader = (
  query: ShareTargetQuery,
  familyId: string | undefined,
) => Promise<ShareTargetPage>;
