// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RemoveLinkTarget } from "../files/types.js";
import type { EntityLinkRecord } from "./types.js";

export const toRemoveHandler = (
  link: EntityLinkRecord,
  title: string,
  requestRemove: ((target: RemoveLinkTarget) => void) | undefined,
): (() => void) | undefined =>
  requestRemove !== undefined && link.canRemove
    ? () => requestRemove({ id: link.id, title })
    : undefined;
