// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareAddedV1, noteShareRemovedV1 } from "@offgrid/contracts";
import { NOTE_SHARE_SUBSCRIBER } from "../../constants.js";
import type { RelationsSubscriberContext } from "../../types.js";
import { noteShareHandler } from "./note-share-handler.js";

export const registerNoteShareSubscribers = (context: RelationsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: NOTE_SHARE_SUBSCRIBER,
    events: [noteShareAddedV1, noteShareRemovedV1],
    runAs: "relations",
    onFailure: "halt",
    handler: (event) => noteShareHandler(context.db, event),
  });
};
