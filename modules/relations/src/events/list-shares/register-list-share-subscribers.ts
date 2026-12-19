// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listShareAddedV1, listShareRemovedV1 } from "@offgrid/contracts";
import { LIST_SHARE_SUBSCRIBER } from "../../constants.js";
import type { RelationsSubscriberContext } from "../../types.js";
import { listShareHandler } from "./list-share-handler.js";

export const registerListShareSubscribers = (context: RelationsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: LIST_SHARE_SUBSCRIBER,
    events: [listShareAddedV1, listShareRemovedV1],
    runAs: "relations",
    onFailure: "halt",
    handler: (event) => listShareHandler(context.db, event),
  });
};
