// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { EventBus } from "@offgrid/event-bus";
import type { Logger } from "@offgrid/observability";
import { describe, expect, it, vi } from "vitest";
import { createNotesModule } from "./create-notes-module.js";

const registerWithSpies = () => {
  const subscribeToEvents = vi.fn();
  const subscribe = vi.fn();
  createNotesModule({ trashRetentionDays: 30 }).registerSubscribers({
    eventBus: { subscribeToEvents, subscribe } as unknown as EventBus,
    db: {} as ModuleDatabase,
  });
  return { subscribeToEvents, subscribe };
};

describe("createNotesModule", () => {
  it("names the module notes", () => {
    expect(createNotesModule({ trashRetentionDays: 30 }).name).toBe("notes");
  });

  it("registers the family membership and the family member role subscriptions that halt on failure", () => {
    const { subscribeToEvents } = registerWithSpies();

    expect(subscribeToEvents.mock.calls.map(([subscription]) => subscription)).toEqual([
      expect.objectContaining({
        name: "notes-family-membership",
        runAs: "notes",
        onFailure: "halt",
      }),
      expect.objectContaining({
        name: "notes-family-member-role",
        runAs: "notes",
        onFailure: "halt",
      }),
    ]);
  });

  it("registers the two user directory subscriptions and the sharer left subscription that halt on failure", () => {
    const { subscribe } = registerWithSpies();

    expect(subscribe.mock.calls.map(([subscription]) => subscription)).toEqual([
      expect.objectContaining({
        name: "notes-sharer-left-family",
        runAs: "notes",
        onFailure: "halt",
      }),
      expect.objectContaining({
        name: "notes-user-directory-from-user-created",
        runAs: "notes",
        onFailure: "halt",
      }),
      expect.objectContaining({
        name: "notes-user-directory-from-user-profile-updated",
        runAs: "notes",
        onFailure: "halt",
      }),
    ]);
  });

  it("provides one trash purge worker", () => {
    const workers = createNotesModule({ trashRetentionDays: 30 }).workers({
      db: {} as ModuleDatabase,
      logger: {} as Logger,
    });

    expect(workers.map((worker) => worker.name)).toEqual(["notes-trash-purge"]);
  });
});
