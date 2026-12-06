// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem } from "@offgrid/ui";
import { toEntityLinkItem } from "./to-entity-link-item.js";
import type { FileLink, RemoveLinkTarget } from "./types.js";

export const toEntityLinkItems = (
  links: readonly FileLink[],
  openEvent: (eventId: string) => void,
  requestRemove?: (target: RemoveLinkTarget) => void,
): EntityLinkItem[] =>
  links.flatMap((link) => toEntityLinkItem(link, openEvent, requestRemove));
