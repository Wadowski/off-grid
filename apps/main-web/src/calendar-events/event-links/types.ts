// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItemsState } from "../../relations/types.js";

export type EventLinkItemsState = EntityLinkItemsState & {
  readonly linkedEventIds: ReadonlySet<string>;
  readonly linkedFileIds: ReadonlySet<string>;
  readonly linkedNoteIds: ReadonlySet<string>;
};
