// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { FileLink } from "./types.js";
import { toLinkedFileIds } from "./to-linked-file-ids.js";

const fileLink = (id: string) => ({ id, end: { type: "file", id } }) as unknown as FileLink;
const eventLink = (id: string) =>
  ({ id, end: { type: "calendar-event", id } }) as unknown as FileLink;

describe("toLinkedFileIds", () => {
  it("collects the ids of linked files and ignores linked events", () => {
    const ids = toLinkedFileIds([fileLink("file-a"), eventLink("event-a"), fileLink("file-b")]);

    expect([...ids]).toEqual(["file-a", "file-b"]);
  });

  it("is empty when the event has no file links", () => {
    expect(toLinkedFileIds([eventLink("event-a")]).size).toBe(0);
  });
});
