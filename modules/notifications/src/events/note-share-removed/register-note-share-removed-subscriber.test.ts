// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteShareRemovedV1 } from "@offgrid/contracts";
import { describe, expect, it, vi } from "vitest";
import type { NotificationHub, NotificationsModuleContext } from "../../types.js";
import { registerNoteShareRemovedSubscriber } from "./register-note-share-removed-subscriber.js";

const SHARED_WITH_USER_ID = "5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c8d";

describe("registerNoteShareRemovedSubscriber", () => {
  it("subscribes to note-share-removed-v1 as the notifications module", () => {
    const subscribe = vi.fn();
    const hub = { publishSignal: vi.fn() } as unknown as NotificationHub;
    registerNoteShareRemovedSubscriber(
      { eventBus: { subscribe } } as unknown as NotificationsModuleContext,
      hub,
    );

    expect(subscribe).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "notifications-inbox-note-share-removed-v1",
        event: noteShareRemovedV1,
        runAs: "notifications",
      }),
    );
  });

  it("sends the sharee one shared-notes-changed signal and carries no other data", async () => {
    const subscribe = vi.fn();
    const publishSignal = vi.fn();
    const hub = { publishSignal } as unknown as NotificationHub;
    registerNoteShareRemovedSubscriber(
      { eventBus: { subscribe } } as unknown as NotificationsModuleContext,
      hub,
    );
    const [{ handler }] = subscribe.mock.calls[0] as [
      { handler: (received: unknown) => Promise<void> },
    ];

    await handler({
      id: "event-1",
      payload: {
        noteId: "note-1",
        ownerUserId: "owner-1",
        sharedWithUserId: SHARED_WITH_USER_ID,
        removedByUserId: null,
        reason: "removed",
      },
    });

    expect(publishSignal).toHaveBeenCalledTimes(1);
    expect(publishSignal).toHaveBeenCalledWith(SHARED_WITH_USER_ID, {
      kind: "shared-notes-changed",
    });
  });
});
