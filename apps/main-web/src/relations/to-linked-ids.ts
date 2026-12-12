// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkRecord, EntityLinkType } from "./types.js";

export const toLinkedIds = (
  links: readonly EntityLinkRecord[],
  endType: EntityLinkType,
): ReadonlySet<string> =>
  new Set(links.flatMap((link) => (link.end?.type === endType ? [link.end.id] : [])));
