// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import {
  MAX_NOTIFICATION_STREAMS_PER_USER,
  NOTIFICATION_STREAM_HEARTBEAT_MS,
  NOTIFICATIONS_MODULE_NAME,
  SUBSCRIBER_QUEUE_LIMIT,
} from "./constants.js";
import { registerNotificationRoutes } from "./http/register-notification-routes.js";
import { registerNoteSharedSubscriber } from "./events/note-shared/register-note-shared-subscriber.js";
import { registerNoteShareRemovedSubscriber } from "./events/note-share-removed/register-note-share-removed-subscriber.js";
import { registerFactSubscribers } from "./events/register-fact-subscribers.js";
import { registerUserNameSubscribers } from "./events/user-names/register-user-name-subscribers.js";
import { createNotificationHubProvider } from "./infrastructure/realtime/create-notification-hub-provider.js";
import { createRealtimeChannel } from "./infrastructure/realtime/create-realtime-channel.js";
import { createRealtimeWorker } from "./workers/realtime/create-realtime-worker.js";
import type {
  NotificationsModuleContext,
  NotificationsModuleOptions,
  NotificationsWorker,
  NotificationsWorkerContext,
} from "./types.js";

export const createNotificationsModule = (options: NotificationsModuleOptions = {}) => {
  const provideRealtimeHub = createNotificationHubProvider(
    SUBSCRIBER_QUEUE_LIMIT,
    MAX_NOTIFICATION_STREAMS_PER_USER,
  );
  return {
    name: NOTIFICATIONS_MODULE_NAME,
    registerRoutes: (api: FastifyInstance, context: NotificationsModuleContext): void => {
      registerNotificationRoutes(api, {
        db: context.db,
        currentUserId: context.currentUserId,
        logger: context.logger,
        hub: provideRealtimeHub(context.logger),
        verifySession: context.verifySession,
        streamHeartbeatMs: options.streamHeartbeatMs ?? NOTIFICATION_STREAM_HEARTBEAT_MS,
      });
    },
    registerSubscribers: (context: NotificationsModuleContext): void => {
      const realtimeChannel = createRealtimeChannel(provideRealtimeHub(context.logger));
      const channels = [realtimeChannel, ...(options.channels ?? [])];
      registerFactSubscribers(context, channels);
      registerUserNameSubscribers(context);
      registerNoteSharedSubscriber(context, channels);
      registerNoteShareRemovedSubscriber(context, provideRealtimeHub(context.logger));
    },
    workers: (context: NotificationsWorkerContext): readonly NotificationsWorker[] => [
      createRealtimeWorker(provideRealtimeHub(context.logger)),
    ],
  };
};
