// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listCreatedV1, listRemovedV1, listUpdatedV1 } from "@offgrid/contracts";
import { LIST_SUBSCRIBER } from "../../constants.js";
import type { RelationsSubscriberContext } from "../../types.js";
import { listProjectionHandler } from "./list-projection-handler.js";

export const registerListSubscribers = (context: RelationsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: LIST_SUBSCRIBER,
    events: [listCreatedV1, listUpdatedV1, listRemovedV1],
    runAs: "relations",
    onFailure: "halt",
    handler: (event) => listProjectionHandler(context.db, event),
  });
};
