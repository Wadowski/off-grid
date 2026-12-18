// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { replaySystemCalendars } from "@offgrid/calendar";
import { moduleDatabaseFor } from "../module-wiring/module-database-for.js";
import type { ServerRuntime } from "../types.js";

export const backfillSystemCalendars = (runtime: ServerRuntime): void => {
  replaySystemCalendars(moduleDatabaseFor(runtime, "calendar"), runtime.pool).catch(
    (error: unknown) => {
      runtime.logger.warn("system calendar backfill failed", {
        action: "calendar.system-calendar-backfill-failed",
        reason: error instanceof Error ? error.name : "NonError",
      });
    },
  );
};
