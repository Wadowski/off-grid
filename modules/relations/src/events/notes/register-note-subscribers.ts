// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteCreatedV1, noteRemovedV1, noteUpdatedV1 } from "@offgrid/contracts";
import { NOTE_SUBSCRIBER } from "../../constants.js";
import type { RelationsSubscriberContext } from "../../types.js";
import { noteProjectionHandler } from "./note-projection-handler.js";

export const registerNoteSubscribers = (context: RelationsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: NOTE_SUBSCRIBER,
    events: [noteCreatedV1, noteUpdatedV1, noteRemovedV1],
    runAs: "relations",
    onFailure: "halt",
    handler: (event) => noteProjectionHandler(context.db, event),
  });
};
