// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { streamSignalSchema } from "./notification-stream-signal-schema.js";

describe("streamSignalSchema", () => {
  it("accepts a shared-notes-changed signal", () => {
    expect(streamSignalSchema.safeParse({ kind: "shared-notes-changed" }).success).toBe(true);
  });

  it("rejects an unknown kind", () => {
    expect(streamSignalSchema.safeParse({ kind: "note-removed" }).success).toBe(false);
  });

  it("rejects a signal that carries any field besides kind", () => {
    expect(
      streamSignalSchema.safeParse({ kind: "shared-notes-changed", noteId: "n1" }).success,
    ).toBe(false);
  });
});
