// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { replayFileDriveIds } from "@offgrid/relations";
import { moduleDatabaseFor } from "../module-wiring/module-database-for.js";
import type { ServerRuntime } from "../types.js";

export const backfillFileDriveIds = (runtime: ServerRuntime): void => {
  replayFileDriveIds(moduleDatabaseFor(runtime, "relations"), runtime.pool).catch(
    (error: unknown) => {
      runtime.logger.warn("file drive id backfill failed", {
        action: "relations.drive-id-backfill-failed",
        reason: error instanceof Error ? error.name : "NonError",
      });
    },
  );
};
