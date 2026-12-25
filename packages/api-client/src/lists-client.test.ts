// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { ApiError, createApiClient, createListsClient } from "./index.js";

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

const LIST = {
  id: LIST_ID,
  ownerUserId: "9f1d2c3b-4a5e-4f60-8a7b-1c2d3e4f5a6b",
  ownerFamilyId: null,
  title: "Books",
  listType: "general",
  archived: false,
  deletedAt: null,
  version: 1,
  createdAt: "2026-12-18T10:00:00.000Z",
  updatedAt: "2026-12-18T10:00:00.000Z",
  mentions: [],
};

describe("createListsClient listLists", () => {
  it("reads a page with the query and the summary counts", async () => {
    const { lists, transport } = listsWith({
      items: [{ ...LIST, itemCount: 5, checkedCount: 2, sharedWithCount: 1 }],
      nextCursor: null,
      total: 1,
    });

    const page = await lists.listLists({ q: "boo", sort: "title", trashed: "false" }, FAMILY_ID);

    expect(page.items[0]).toMatchObject({ itemCount: 5, checkedCount: 2, sharedWithCount: 1 });
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists?q=boo&sort=title&trashed=false`);
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("rejects a page that has no counts", async () => {
    const { lists } = listsWith({ items: [LIST], nextCursor: null, total: 1 });

    await expect(lists.listLists()).rejects.toThrow();
  });
});

describe("createListsClient countLists", () => {
  it("reads the counts", async () => {
    const counts = { all: 3, general: 2, shopping: 1, personal: 2, families: [], trash: 0 };
    const { lists, transport } = listsWith(counts);

    await expect(lists.countLists()).resolves.toEqual(counts);
    expect(String(transport.mock.calls[0][0])).toBe(`${BASE_URL}/lists/counts`);
  });

  it("rejects counts that do not match", async () => {
    const { lists } = listsWith({ all: -1 });

    await expect(lists.countLists()).rejects.toThrow();
  });
});

describe("createListsClient restoreList", () => {
  it("posts the restore and returns the list", async () => {
    const { lists, transport } = listsWith(LIST);

    await expect(lists.restoreList(LIST_ID)).resolves.toEqual(LIST);
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}/restore`);
    expect(init?.method).toBe("POST");
  });
});

const ITEM_ID = "9d1c2b3a-4e5f-4a6b-8c7d-0e1f2a3b4c5d";
const ITEM_TIMESTAMP = "2026-01-02T03:04:05.000Z";

const itemRecord = (overrides: Record<string, unknown> = {}) => ({
  id: ITEM_ID,
  listId: LIST_ID,
  ownerUserId: null,
  ownerFamilyId: FAMILY_ID,
  listType: "shopping",
  text: "Milk",
  status: "to_buy",
  checked: false,
  assigneeUserId: null,
  version: 1,
  deletedAt: null,
  mentions: [],
  createdAt: ITEM_TIMESTAMP,
  updatedAt: ITEM_TIMESTAMP,
  ...overrides,
});

describe("createListsClient list items", () => {
  it("reads the items of a list with the family header", async () => {
    const { lists, transport } = listsWith({ items: [itemRecord()] });

    const page = await lists.listListItems(LIST_ID, FAMILY_ID);

    expect(page.items[0]).toMatchObject({ id: ITEM_ID, text: "Milk" });
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}/items`);
    expect(init?.method).toBe("GET");
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("adds an item with a POST to the list items route", async () => {
    const { lists, transport } = listsWith(itemRecord());

    await lists.createListItem(LIST_ID, { text: "Milk", status: "to_buy" }, FAMILY_ID);

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}/items`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ text: "Milk", status: "to_buy" });
  });

  it("changes an item with a PATCH that carries the expected version", async () => {
    const { lists, transport } = listsWith(itemRecord({ status: "bought", version: 3 }));

    const item = await lists.updateListItem(ITEM_ID, { expectedVersion: 2, status: "bought" });

    expect(item.status).toBe("bought");
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/items/${ITEM_ID}`);
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ expectedVersion: 2, status: "bought" });
  });

  it("checks an item with a POST and unchecks it with a DELETE, both with the version", async () => {
    const { lists, transport } = listsWith(itemRecord({ checked: true, version: 2 }));

    await lists.setListItemChecked(ITEM_ID, true, 1);
    await lists.setListItemChecked(ITEM_ID, false, 2);

    const [checkUrl, checkInit] = transport.mock.calls[0];
    expect(String(checkUrl)).toBe(`${BASE_URL}/lists/items/${ITEM_ID}/check`);
    expect(checkInit?.method).toBe("POST");
    expect(JSON.parse(String(checkInit?.body))).toEqual({ expectedVersion: 1 });
    expect(transport.mock.calls[1][1]?.method).toBe("DELETE");
    expect(JSON.parse(String(transport.mock.calls[1][1]?.body))).toEqual({ expectedVersion: 2 });
  });

  it("moves an item to the trash and restores it", async () => {
    const { lists, transport } = listsWith(itemRecord({ deletedAt: ITEM_TIMESTAMP }));

    await lists.trashListItem(ITEM_ID);
    await lists.restoreListItem(ITEM_ID);

    expect(String(transport.mock.calls[0][0])).toBe(`${BASE_URL}/lists/items/${ITEM_ID}`);
    expect(transport.mock.calls[0][1]?.method).toBe("DELETE");
    expect(String(transport.mock.calls[1][0])).toBe(`${BASE_URL}/lists/items/${ITEM_ID}/restore`);
    expect(transport.mock.calls[1][1]?.method).toBe("POST");
  });

  it("surfaces a 409 version conflict as an ApiError with the current version", async () => {
    const transport = vi.fn<typeof fetch>().mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            code: "VERSION_CONFLICT",
            message: "The item was changed in the meantime.",
            currentVersion: 4,
          }),
          { status: 409, headers: { "content-type": "application/json" } },
        ),
    );
    const lists = createListsClient(createApiClient({ baseUrl: BASE_URL, fetch: transport }));

    const error = await lists
      .setListItemChecked(ITEM_ID, true, 1)
      .then(() => undefined)
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: "VERSION_CONFLICT" });
  });

  it("refuses an item response that does not match the schema", async () => {
    const { lists } = listsWith(itemRecord({ status: 42 }));

    await expect(lists.trashListItem(ITEM_ID)).rejects.toThrow();
  });
});

describe("createListsClient getList", () => {
  it("reads one list by id with the family header", async () => {
    const { lists, transport } = listsWith({
      id: LIST_ID,
      ownerUserId: null,
      ownerFamilyId: FAMILY_ID,
      title: "Groceries",
      listType: "shopping",
      archived: false,
      deletedAt: null,
      version: 1,
      mentions: [],
      createdAt: ITEM_TIMESTAMP,
      updatedAt: ITEM_TIMESTAMP,
    });

    const list = await lists.getList(LIST_ID, FAMILY_ID);

    expect(list).toMatchObject({ id: LIST_ID, title: "Groceries" });
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}`);
    expect(init?.method).toBe("GET");
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });
});

const storedList = {
  id: LIST_ID,
  ownerUserId: "2d9b7c14-5e3a-4f81-a6c2-9b0d1e2f3a4b",
  ownerFamilyId: null,
  title: "Groceries",
  listType: "shopping",
  version: 1,
  mentions: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  archived: false,
  deletedAt: null,
};

describe("createListsClient createList", () => {
  it("posts the list with the family header for a family list", async () => {
    const { lists, transport } = listsWith({
      ...storedList,
      ownerUserId: null,
      ownerFamilyId: FAMILY_ID,
    });

    await lists.createList(
      { scope: "family", title: "Groceries", listType: "shopping" },
      FAMILY_ID,
    );

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      scope: "family",
      title: "Groceries",
      listType: "shopping",
    });
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("sends no family header for a personal list", async () => {
    const { lists, transport } = listsWith(storedList);

    await lists.createList({ scope: "personal", title: "Groceries" }, FAMILY_ID);

    const [, init] = transport.mock.calls[0];
    expect(new Headers(init?.headers).get("x-offgrid-family-id")).toBeNull();
  });
});

describe("createListsClient updateList", () => {
  it("patches the title with the expected version", async () => {
    const { lists, transport } = listsWith({ ...storedList, version: 2 });

    await lists.updateList(LIST_ID, { title: "Groceries", expectedVersion: 1 });

    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}`);
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ title: "Groceries", expectedVersion: 1 });
  });
});

describe("createListsClient listListMentionables", () => {
  it("reads the people who can be mentioned", async () => {
    const users = [{ userId: "2d9b7c14-5e3a-4f81-a6c2-9b0d1e2f3a4b", displayName: "Ben" }];
    const { lists, transport } = listsWith({ users });

    await expect(lists.listListMentionables(LIST_ID)).resolves.toEqual({ users });
    const [url] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}/mentionables`);
  });
});

describe("createListsClient trashList", () => {
  it("deletes the list and returns the trashed list", async () => {
    const { lists, transport } = listsWith({
      ...storedList,
      deletedAt: "2026-12-19T10:00:00.000Z",
    });

    const trashed = await lists.trashList(LIST_ID);

    expect(trashed.deletedAt).not.toBeNull();
    const [url, init] = transport.mock.calls[0];
    expect(String(url)).toBe(`${BASE_URL}/lists/${LIST_ID}`);
    expect(init?.method).toBe("DELETE");
  });
});
