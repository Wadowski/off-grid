// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { StreamSignal } from "@offgrid/contracts";
import type {
  ListedNotification,
  NoticeSubscriber,
  QueuedItem,
  SubscriberPushResult,
  SubscriberQueue,
} from "../../types.js";

export const createSubscriberQueue = (
  subscriber: NoticeSubscriber,
  limit: number,
  onSendFailure: (error: unknown) => void,
): SubscriberQueue => {
  const pending: QueuedItem[] = [];
  let draining = false;
  let stopped = false;

  const deliver = async (item: QueuedItem): Promise<void> => {
    if (item.kind === "notice") {
      await subscriber.send(item.notice);
      return;
    }
    await subscriber.sendSignal?.(item.signal);
  };

  const sendFirstPending = async (): Promise<boolean> => {
    const item = pending[0];
    if (item === undefined) {
      return false;
    }
    try {
      await deliver(item);
      return true;
    } catch (error: unknown) {
      if (!stopped) {
        onSendFailure(error);
      }
      return false;
    }
  };

  const drain = async (): Promise<void> => {
    while (!stopped && pending.length > 0) {
      const delivered = await sendFirstPending();
      if (!delivered) {
        break;
      }
      pending.shift();
    }
    draining = false;
  };

  const enqueue = (item: QueuedItem): SubscriberPushResult => {
    if (stopped) {
      return "stopped";
    }
    if (pending.length >= limit) {
      return "overflow";
    }
    pending.push(item);
    if (!draining) {
      draining = true;
      void drain();
    }
    return "queued";
  };

  const push = (notice: ListedNotification): SubscriberPushResult =>
    enqueue({ kind: "notice", notice });

  const pushSignal = (signal: StreamSignal): SubscriberPushResult =>
    enqueue({ kind: "signal", signal });

  const stop = (): void => {
    stopped = true;
    pending.length = 0;
  };

  return { push, pushSignal, stop };
};
