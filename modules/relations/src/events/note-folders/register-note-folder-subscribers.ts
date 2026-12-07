// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteFolderCreatedV1, noteFolderRemovedV1, noteFolderUpdatedV1 } from "@offgrid/contracts";
import { NOTE_FOLDER_SUBSCRIBER } from "../../constants.js";
import type { RelationsSubscriberContext } from "../../types.js";
import { noteFolderHandler } from "./note-folder-handler.js";

export const registerNoteFolderSubscribers = (context: RelationsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: NOTE_FOLDER_SUBSCRIBER,
    events: [noteFolderCreatedV1, noteFolderUpdatedV1, noteFolderRemovedV1],
    runAs: "relations",
    onFailure: "halt",
    handler: (event) => noteFolderHandler(context.db, event),
  });
};
