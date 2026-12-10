// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { notificationListQuerySchema } from "./notification-list-query-schema.js";
import { uuidSchema } from "./uuid-schema.js";

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const errorResponse = (description: string) => ({
  description,
  content: jsonContent("ErrorResponse"),
});

const unauthenticated = errorResponse("UNAUTHENTICATED: the request has no signed-in person.");

const notFound = errorResponse(
  "NOT_FOUND: the notification does not exist or it is not the signed-in person's.",
);

const validationFailed = errorResponse(
  "VALIDATION_FAILED: a query value does not match the request schema (including an unknown category or an unread value other than true), or the cursor is not one the server issued.",
);

const listQueryParameters = [
  {
    name: "cursor",
    in: "query",
    required: false,
    description:
      "The cursor from the previous page's nextCursor. Omit it for the first page. It is opaque.",
    schema: z.toJSONSchema(notificationListQuerySchema.shape.cursor.unwrap()),
  },
  {
    name: "limit",
    in: "query",
    required: false,
    description: "The number of notifications per page.",
    schema: z.toJSONSchema(notificationListQuerySchema.shape.limit),
  },
  {
    name: "category",
    in: "query",
    required: false,
    description:
      "Only the notifications of this category. Omit it to list every category. Filters combine with unread.",
    schema: z.toJSONSchema(notificationListQuerySchema.shape.category.unwrap()),
  },
  {
    name: "unread",
    in: "query",
    required: false,
    description:
      "Set to true to list only unread notifications. Other values are rejected. The unreadCount field always counts the whole inbox.",
    schema: z.toJSONSchema(notificationListQuerySchema.shape.unread.unwrap()),
  },
];

const lastEventIdParameter = {
  name: "Last-Event-ID",
  in: "header",
  required: false,
  description:
    "The id of the last notification the client received. When it is a notification of the caller, the notifications newer than it are replayed before live ones. An invalid, unknown or other person's id gets a `: reset` comment instead and no replay.",
  schema: z.toJSONSchema(uuidSchema),
};

const notificationIdParameter = {
  name: "notificationId",
  in: "path",
  required: true,
  schema: z.toJSONSchema(uuidSchema),
};

export const notificationsOpenApiPaths = {
  "/me/notifications": {
    get: {
      operationId: "listNotifications",
      summary:
        "List the signed-in person's notifications, newest first, one page at a time. total counts the notifications that match the filters; unreadCount counts the whole inbox.",
      parameters: listQueryParameters,
      responses: {
        "200": {
          description: "One page of notifications.",
          content: jsonContent("NotificationList"),
        },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  "/me/notifications/stream": {
    get: {
      operationId: "streamNotifications",
      summary:
        "Open a live stream of the signed-in person's new notifications as Server-Sent Events. Use fetch with the bearer header: EventSource cannot send it. Each notice is one notification frame, and a heartbeat comment is sent about every 25 seconds. A reconnect that sends Last-Event-ID first receives the notices newer than that one, oldest first, up to 200. The stream ends when the session is signed out or expires, when the access token expires, or when the person has more than 10 open streams and this is the oldest.",
      parameters: [lastEventIdParameter],
      responses: {
        "200": {
          description:
            "A text/event-stream. A notice is sent as `event: notification`, `id: <notification id>` and `data: <notification JSON on one line>`, ended by a blank line. Replayed notices use the same frame. A comment line `: reset` is sent when Last-Event-ID cannot be replayed: it is invalid, unknown, another person's, or more than 200 notices are newer. A comment line `: heartbeat` is sent about every 25 seconds and carries no data. A signal is sent as `event: signal` and `data: <signal JSON on one line>`, with no `id:` line: it is not stored, is not replayed and makes no inbox row. Its kind is `shared-notes-changed`, sent when a note stops being shared with the person. A signal carries no id, name or title. Unknown kinds must be ignored.",
          content: {
            "text/event-stream": { schema: { type: "string" } },
          },
        },
        "401": unauthenticated,
      },
    },
  },
  "/me/notifications/{notificationId}/read": {
    post: {
      operationId: "markNotificationRead",
      summary: "Mark one of the signed-in person's notifications as read",
      parameters: [notificationIdParameter],
      responses: {
        "204": {
          description: "The notification is marked read. Re-marking keeps the first read time.",
        },
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/me/notifications/read-all": {
    post: {
      operationId: "markAllNotificationsRead",
      summary:
        "Mark every unread notification of the signed-in person as read. Notifications already read keep their first read time. updated counts the notifications that were unread.",
      responses: {
        "200": {
          description: "The number of notifications that were marked read.",
          content: jsonContent("NotificationsMarkAllRead"),
        },
        "401": unauthenticated,
      },
    },
  },
};
