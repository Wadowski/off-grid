// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkVariant } from "../entity-link-row/types.js";

export type EntityLinkListSkeletonProps = {
  readonly rows: number;
  readonly variant: EntityLinkVariant;
  readonly testId?: string;
};
