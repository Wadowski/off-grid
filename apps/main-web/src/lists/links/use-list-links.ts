// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyIdSchema } from "@offgrid/contracts";
import type { EntityLinkMode } from "@offgrid/ui";
import { subscribeEventsChanged } from "../../calendar-events/subscribe-events-changed.js";
import { toLinkedIdsByType } from "../../relations/to-linked-ids-by-type.js";
import { useEntityLinkItems } from "../../relations/use-entity-link-items.js";
import type { ListLinks } from "../types.js";

export const useListLinks = (
  listId: string | undefined,
  familyId: string | null,
  mode: EntityLinkMode,
): ListLinks => {
  const linkFamilyId = familyId === null ? null : familyIdSchema.parse(familyId);
  const links = useEntityLinkItems(
    "list",
    listId,
    linkFamilyId ?? undefined,
    mode,
    subscribeEventsChanged,
  );
  return {
    ...links,
    familyId: linkFamilyId,
    linkedIdsByType: toLinkedIdsByType(links.links),
  };
};
