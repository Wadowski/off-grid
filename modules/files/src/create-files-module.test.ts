// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import type { EventBus } from "@offgrid/event-bus";
import { createLogger } from "@offgrid/observability";
import { describe, expect, it, vi } from "vitest";
import { createFilesModule } from "./create-files-module.js";

describe("createFilesModule", () => {
  it("names the module files and registers the storage integrity sweep, content ticket prune and trash purge workers", () => {
    const module = createFilesModule({
      directory: "/data/files",
      maxUploadBytes: 1024,
      trashRetentionDays: 30,
    });
    const workers = module.workers({
      db: {} as ModuleDatabase,
      logger: createLogger({ sink: () => undefined }),
    });

    expect(module.name).toBe("files");
    expect(workers.map((worker) => worker.name)).toEqual([
      "files-storage-integrity-sweep",
      "files-content-ticket-prune",
      "files-trash-purge",
    ]);
  });

  it("registers one family membership subscription that halts on failure", () => {
    const module = createFilesModule({
      directory: "/data/files",
      maxUploadBytes: 1024,
      trashRetentionDays: 30,
    });
    const subscribeToEvents = vi.fn();

    module.registerSubscribers({
      eventBus: { subscribeToEvents, subscribe: vi.fn() } as unknown as EventBus,
      db: {} as ModuleDatabase,
    });

    expect(subscribeToEvents).toHaveBeenCalledTimes(2);
    expect(subscribeToEvents).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "files-family-membership",
        runAs: "files",
        onFailure: "halt",
      }),
    );
  });

  it("registers the personal and family drive subscriptions", () => {
    const module = createFilesModule({
      directory: "/data/files",
      maxUploadBytes: 1024,
      trashRetentionDays: 30,
    });
    const subscribe = vi.fn();

    module.registerSubscribers({
      eventBus: { subscribeToEvents: vi.fn(), subscribe } as unknown as EventBus,
      db: {} as ModuleDatabase,
    });

    expect(subscribe.mock.calls.map(([subscription]) => subscription.name)).toEqual([
      "files-personal-drive-from-user-created",
      "files-family-drive-from-family-created",
    ]);
  });

  it("registers one shared cover subscription for both meal events", () => {
    const module = createFilesModule({
      directory: "/data/files",
      maxUploadBytes: 1024,
      trashRetentionDays: 30,
    });
    const subscribeToEvents = vi.fn();

    module.registerSubscribers({
      eventBus: { subscribeToEvents, subscribe: vi.fn() } as unknown as EventBus,
      db: {} as ModuleDatabase,
    });

    expect(subscribeToEvents).toHaveBeenCalledWith(
      expect.objectContaining({ name: "files-shared-cover-from-meals", runAs: "files" }),
    );
  });
});
