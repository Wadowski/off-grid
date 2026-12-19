// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { createApiClient, createListsClient } from "./index.js";

const BASE_URL = "http://localhost:3000/api";
const LIST_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";
const FAMILY_ID = "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c";

const listsWith = (body: unknown) => {
  const transport = vi.fn<typeof fetch>().mockImplementation(
    async () =>
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
  );
  const client = createApiClient({ baseUrl: BASE_URL, fetch: transport });
  return { lists: createListsClient(client), transport };
};

describe("createListsClient listItemSuggestions", () => {
  it("reads suggestions with the query and the family header", async () => {
    const { lists, transport } = listsWith({
      items: [{ text: "Milk", useCount: 2 }],
      nextCursor: null,
    });

    const page = await lists.listItemSuggestions(LIST_ID, { q: "mi", limit: 5 }, FAMILY_ID);

    expect(page).toEqual({ items: [{ text: "Milk", useCount: 2 }], nextCursor: null });
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}/item-suggestions?q=mi&limit=5`);
    expect(init?.method).toBe("GET");
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("sends no family header when none is given and encodes the query text", async () => {
    const { lists, transport } = listsWith({ items: [], nextCursor: null });

    await lists.listItemSuggestions(LIST_ID, { q: "100% juice" });

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}/item-suggestions?q=100%25+juice`);
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBeNull();
  });

  it("refuses a response that does not match the schema", async () => {
    const { lists } = listsWith({ items: [{ text: "Milk" }], nextCursor: null });

    await expect(lists.listItemSuggestions(LIST_ID, { q: "mi" })).rejects.toThrow();
  });
});

describe("createListsClient createListCalendarEvent", () => {
  const CALENDAR_ID = "1f4e7a2b-8c3d-4e5f-9a6b-7c8d9e0f1a2b";
  const EVENT_ID = "9a0b1c2d-3e4f-4a5b-8c6d-7e8f9a0b1c2d";
  const LINK_ID = "5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f7a8b";
  const eventAndLink = {
    event: {
      id: EVENT_ID,
      calendarId: CALENDAR_ID,
      title: "Groceries",
      location: null,
      description: null,
      isAllDay: false,
      startsAt: "2026-11-20T09:00:00.000Z",
      endsAt: "2026-11-20T10:00:00.000Z",
      startDate: null,
      endDate: null,
      readOnly: false,
    },
    link: {
      id: LINK_ID,
      sourceType: "list",
      sourceId: LIST_ID,
      targetType: "calendar-event",
      targetId: EVENT_ID,
      createdAt: "2026-11-19T08:00:00.000Z",
    },
  };
  const body = {
    calendarId: CALENDAR_ID,
    isAllDay: false as const,
    startsAt: "2026-11-20T09:00:00Z",
    endsAt: "2026-11-20T10:00:00Z",
  };

  it("posts the event request to the list and reads the event and the link", async () => {
    const { lists, transport } = listsWith(eventAndLink);

    const created = await lists.createListCalendarEvent(LIST_ID, body, FAMILY_ID);

    expect(created).toEqual(eventAndLink);
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}/calendar-event`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual(body);
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("refuses a response without the link", async () => {
    const { lists } = listsWith({ event: eventAndLink.event });

    await expect(lists.createListCalendarEvent(LIST_ID, body)).rejects.toThrow();
  });
});
