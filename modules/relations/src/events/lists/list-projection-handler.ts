// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listCreatedV1, listRemovedV1, listUpdatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventOf } from "@offgrid/event-bus";
import { listEndpointOf } from "../../infrastructure/link-kinds/list/list-endpoint-of.js";
import { setOwnerContext } from "../../infrastructure/linkable-entities/set-owner-context.js";
import { applyLinkableEntityRemoval } from "../apply-linkable-entity-removal.js";
import { applyLinkableEntityUpsert } from "../apply-linkable-entity-upsert.js";
import { requireOwner } from "../require-owner.js";
import { deletedAtOfListEvent } from "./deleted-at-of-list-event.js";

export const listProjectionHandler = (
  db: ModuleDatabase,
  event:
    EventOf<typeof listCreatedV1> | EventOf<typeof listUpdatedV1> | EventOf<typeof listRemovedV1>,
): Promise<void> =>
  db.$transaction(async (tx) => {
    const owner = requireOwner(event);
    await setOwnerContext(tx, owner);
    if (event.type === listRemovedV1.name) {
      return applyLinkableEntityRemoval(tx, {
        endpoint: listEndpointOf(event.payload.listId),
        deletedAt: new Date(event.occurredAt),
        sourceVersion: event.sourceVersion,
      });
    }
    return applyLinkableEntityUpsert(tx, {
      endpoint: listEndpointOf(event.payload.listId),
      owner,
      containerId: null,
      title: event.payload.title,
      deletedAt: deletedAtOfListEvent(event),
      linksGovernedByEnd: true,
      sourceVersion: event.sourceVersion,
    });
  });
