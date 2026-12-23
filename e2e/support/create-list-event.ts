// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { Session } from "./factories/instance-admin.js";
import { bearer } from "./family-sessions.js";

const EVENT_START = "2026-12-20T09:00:00Z";
const EVENT_END = "2026-12-20T10:00:00Z";

export const createListEvent = (
  api: APIRequestContext,
  session: Session,
  listId: string,
  input: { calendarId: string; title: string },
  headers: Record<string, string> = {},
): Promise<APIResponse> =>
  api.post(`/api/lists/${listId}/calendar-event`, {
    headers: { ...bearer(session), ...headers },
    data: { ...input, isAllDay: false, startsAt: EVENT_START, endsAt: EVENT_END },
    failOnStatusCode: false,
  });
