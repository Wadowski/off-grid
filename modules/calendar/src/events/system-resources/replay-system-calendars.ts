// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { replayEvents } from "@offgrid/event-bus";
import type { Pool } from "pg";
import {
  familySystemCalendarSubscription,
  userSystemCalendarSubscription,
} from "./register-system-calendar-subscribers.js";

// Startup backfill for OG-332. Replays the creation events of existing users and families
// through the provisioning handlers. Provisioning is idempotent on (system key, owner), so the
// owners that already have their system calendars are left alone.
export const replaySystemCalendars = async (db: ModuleDatabase, pool: Pool): Promise<number> => {
  const users = await replayEvents(userSystemCalendarSubscription(db), { pool });
  const families = await replayEvents(familySystemCalendarSubscription(db), { pool });
  return users + families;
};
