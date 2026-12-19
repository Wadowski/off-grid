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
