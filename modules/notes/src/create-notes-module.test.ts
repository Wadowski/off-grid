// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { EventBus } from "@offgrid/event-bus";
import { describe, expect, it, vi } from "vitest";
import { createNotesModule } from "./create-notes-module.js";

describe("createNotesModule", () => {
  it("names the module notes", () => {
    expect(createNotesModule().name).toBe("notes");
  });

  it("registers one family membership subscription that halts on failure", () => {
    const subscribeToEvents = vi.fn();
    const subscribe = vi.fn();

    createNotesModule().registerSubscribers({
      eventBus: { subscribeToEvents, subscribe } as unknown as EventBus,
      db: {} as ModuleDatabase,
    });

    expect(subscribeToEvents).toHaveBeenCalledTimes(1);
    expect(subscribeToEvents).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "notes-family-membership",
        runAs: "notes",
        onFailure: "halt",
      }),
    );
  });
});
