// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarSchema, type NewCalendarEventInput } from "@offgrid/contracts";
import { describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { createListEvent } from "./create-list-event.js";

vi.mock("../../api/web-api-client.js", () => ({
  webListsClient: { createListCalendarEvent: vi.fn() },
}));

const FAMILY_ID = "5a2b9c8d-7e6f-4a1b-9c2d-3e4f5a6b7c8d";

const calendar = (id: string, familyId: string | null, managedByModule: string | null = null) =>
  calendarSchema.parse({
    id,
    name: "Calendar",
    color: "teal",
    familyId,
    isDefault: false,
    managedByModule,
  });

const personal = calendar("1f2e3d4c-5b6a-4978-8a9b-0c1d2e3f4a5b", null);
const family = calendar("3b4c5d6e-7f80-4192-8c3d-2e3f4a5b6c7d", FAMILY_ID);

const request = { title: "Weekly shop" } as NewCalendarEventInput;

describe("createListEvent", () => {
  it("posts the event to the list with the calendar and its family, and returns the event", async () => {
    vi.mocked(webListsClient.createListCalendarEvent).mockResolvedValue({
      event: { id: "event-1" },
    } as never);

    const event = await createListEvent([personal, family], null, "list-1", family.id, request);

    expect(event).toEqual({ id: "event-1" });
    expect(webListsClient.createListCalendarEvent).toHaveBeenCalledWith(
      "list-1",
      { title: "Weekly shop", calendarId: family.id },
      FAMILY_ID,
    );
  });
});
