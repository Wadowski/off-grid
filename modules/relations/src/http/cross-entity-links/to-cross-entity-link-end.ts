// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ResolvedLinkEnd } from "../../types.js";

export const toCrossEntityLinkEnd = (end: ResolvedLinkEnd) => ({
  type: end.entityType,
  id: end.entityId,
  title: end.title,
  ...end.details,
});
