// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  calendarEventGuestInvitedV1,
  calendarMealPlanReminderDueV1,
  calendarReminderDueV1,
  listMentionAddedV1,
  noteMentionAddedV1,
  passwordChangedV1,
  recoveryCodeRegeneratedV1,
  type EventDefinition,
} from "@offgrid/contracts";
import type { NotificationCategory, NotificationType, StreamSignal } from "@offgrid/contracts";
import type { z } from "zod";

export const NOTIFICATIONS_MODULE_NAME = "notifications";

export const INBOX_SUBSCRIBER_PREFIX = "notifications-inbox";

export const SUBSCRIBER_QUEUE_LIMIT = 100;

export const REALTIME_WORKER_NAME = "notifications-realtime";

export const REALTIME_CHANNEL_NAME = "realtime";

export const NOTIFICATION_STREAM_HEARTBEAT_MS = 25_000;

export const MAX_NOTIFICATION_STREAMS_PER_USER = 10;

export const NOTIFICATION_STREAM_HEADERS = {
  "content-type": "text/event-stream",
  "cache-control": "no-cache",
  "x-accel-buffering": "no",
} as const;

export const MAX_TIMER_DELAY_MS = 2_147_483_647;

export const HEARTBEAT_COMMENT = ": heartbeat\n\n";

export const STREAM_CONNECTED_COMMENT = ": connected\n\n";

export const STREAM_RESET_COMMENT = ": reset\n\n";

export const MAX_REPLAY_NOTICES = 200;

export const NOTIFICATION_CATEGORY_BY_TYPE: Record<NotificationType, NotificationCategory> = {
  "password-changed": "account-security",
  "recovery-code-regenerated": "account-security",
  "event-invited": "calendar",
  "event-reminder": "calendar",
  "meal-reminder": "meal-planner",
  "note-shared": "notes",
  "note-mentioned": "notes",
  "list-mentioned": "lists",
};

type FactEvent = EventDefinition<string, number, z.ZodObject>;

type PayloadKey<Event extends FactEvent> = keyof z.infer<Event["schema"]> & string;

interface FactNotice<Event extends FactEvent> {
  readonly event: Event;
  readonly noticeType: string;
  readonly recipientKey: PayloadKey<Event>;
  readonly dataKeys: readonly PayloadKey<Event>[];
}

const factNotice = <Event extends FactEvent>(notice: FactNotice<Event>): FactNotice<Event> =>
  notice;

export const FACT_NOTICES = [
  factNotice({
    event: passwordChangedV1,
    noticeType: "password-changed",
    recipientKey: "userId",
    dataKeys: [],
  }),
  factNotice({
    event: recoveryCodeRegeneratedV1,
    noticeType: "recovery-code-regenerated",
    recipientKey: "userId",
    dataKeys: [],
  }),
  factNotice({
    event: calendarEventGuestInvitedV1,
    noticeType: "event-invited",
    recipientKey: "guestUserId",
    dataKeys: ["eventId"],
  }),
  factNotice({
    event: calendarReminderDueV1,
    noticeType: "event-reminder",
    recipientKey: "userId",
    dataKeys: ["eventId"],
  }),
  factNotice({
    event: calendarMealPlanReminderDueV1,
    noticeType: "meal-reminder",
    recipientKey: "userId",
    dataKeys: ["eventId"],
  }),
  factNotice({
    event: noteMentionAddedV1,
    noticeType: "note-mentioned",
    recipientKey: "mentionedUserId",
    dataKeys: ["noteId", "mentionedByUserId", "mentionedByDisplayName"],
  }),
  factNotice({
    event: listMentionAddedV1,
    noticeType: "list-mentioned",
    recipientKey: "mentionedUserId",
    dataKeys: ["listId", "itemId", "mentionedByUserId", "mentionedByDisplayName"],
  }),
] as const;

export const SHARED_NOTES_CHANGED_SIGNAL: StreamSignal = { kind: "shared-notes-changed" };
