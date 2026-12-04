// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileCreatedV1, fileRemovedV1, fileUpdatedV1 } from "@offgrid/contracts";
import { FILE_SUBSCRIBER } from "../../constants.js";
import type { RelationsSubscriberContext } from "../../types.js";
import { fileProjectionHandler } from "./file-projection-handler.js";

export const registerFileSubscribers = (context: RelationsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: FILE_SUBSCRIBER,
    events: [fileCreatedV1, fileUpdatedV1, fileRemovedV1],
    runAs: "relations",
    onFailure: "halt",
    handler: (event) => fileProjectionHandler(context.db, event),
  });
};
