// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fileCreatedV1, fileUpdatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { replayEvents, type EventOf } from "@offgrid/event-bus";
import type { Pool } from "pg";
import { fileProjectionHandler } from "./file-projection-handler.js";

export const replayFileDriveIds = async (db: ModuleDatabase, pool: Pool): Promise<number> => {
  const created = await replayEvents(
    {
      event: fileCreatedV1,
      runAs: "relations",
      handler: (event: EventOf<typeof fileCreatedV1>) => fileProjectionHandler(db, event),
    },
    { pool },
  );
  const updated = await replayEvents(
    {
      event: fileUpdatedV1,
      runAs: "relations",
      handler: (event: EventOf<typeof fileUpdatedV1>) => fileProjectionHandler(db, event),
    },
    { pool },
  );
  return created + updated;
};
