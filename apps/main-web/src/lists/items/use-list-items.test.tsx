// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { buildListItem, ITEM_ID, LIST_ID } from "./test/list-item-fixtures.js";
import { useListItems } from "./use-list-items.js";

vi.mock("../../api/web-api-client.js", () => ({
  webListsClient: {
    listListItems: vi.fn(),
    setListItemChecked: vi.fn(),
  },
}));
vi.mock("../../shares/use-shared-fallback-refresh.js", () => ({
  useSharedFallbackRefresh: vi.fn(),
}));

const mocked = vi.mocked(webListsClient);

const conflict = () => new ApiError(409, "VERSION_CONFLICT", "changed");

describe("useListItems", () => {
  beforeEach(() => {
    mocked.listListItems.mockResolvedValue({ items: [buildListItem()] });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("loads the items of the list and is ready", async () => {
    const { result } = renderHook(() => useListItems(LIST_ID));

    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    expect(mocked.listListItems).toHaveBeenCalledWith(LIST_ID);
    expect(result.current.state.items).toEqual([buildListItem()]);
  });

  it("marks the list as failed when the first load fails", async () => {
    mocked.listListItems.mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useListItems(LIST_ID));

    await waitFor(() => expect(result.current.state.status).toBe("failed"));
  });

  it("shows the server version when a write is saved", async () => {
    mocked.setListItemChecked.mockResolvedValue(
      buildListItem({ checked: true, version: 2, status: "bought" }),
    );
    const { result } = renderHook(() => useListItems(LIST_ID));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.writeItem(
        ITEM_ID,
        { checked: true, status: "bought" },
        (version) => webListsClient.setListItemChecked(ITEM_ID, true, version),
      );
    });

    expect(outcome).toBe("saved");
    expect(mocked.setListItemChecked).toHaveBeenCalledWith(ITEM_ID, true, 1);
    expect(result.current.state.items[0]).toMatchObject({ checked: true, version: 2 });
  });

  it("rolls the row back and says so when the write fails", async () => {
    mocked.setListItemChecked.mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useListItems(LIST_ID));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.writeItem(ITEM_ID, { checked: true }, (version) =>
        webListsClient.setListItemChecked(ITEM_ID, true, version),
      );
    });

    expect(outcome).toBe("failed");
    expect(result.current.state.items[0]).toMatchObject({ checked: false, version: 1 });
  });

  it("reloads from the server and shows the conflict notice on a 409", async () => {
    mocked.setListItemChecked.mockRejectedValue(conflict());
    mocked.listListItems.mockResolvedValueOnce({ items: [buildListItem()] }).mockResolvedValueOnce({
      items: [buildListItem({ version: 3, text: "Oat milk" })],
    });
    const { result } = renderHook(() => useListItems(LIST_ID));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.writeItem(ITEM_ID, { checked: true }, (version) =>
        webListsClient.setListItemChecked(ITEM_ID, true, version),
      );
    });

    expect(outcome).toBe("conflict");
    expect(result.current.state.notice).toBe("conflict");
    expect(result.current.state.items[0]).toMatchObject({ text: "Oat milk", version: 3 });
  });

  it("keeps a row in flight when a refresh arrives before the response", async () => {
    let resolveWrite: (value: ReturnType<typeof buildListItem>) => void = () => undefined;
    mocked.setListItemChecked.mockReturnValue(
      new Promise((resolve) => {
        resolveWrite = resolve;
      }),
    );
    const { result } = renderHook(() => useListItems(LIST_ID));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    let pending: Promise<string> = Promise.resolve("");
    act(() => {
      pending = result.current.writeItem(ITEM_ID, { checked: true }, (version) =>
        webListsClient.setListItemChecked(ITEM_ID, true, version),
      );
    });
    mocked.listListItems.mockResolvedValue({ items: [buildListItem({ version: 1 })] });
    await act(async () => {
      await result.current.reload();
    });

    expect(result.current.state.items[0]).toMatchObject({ checked: true });
    await act(async () => {
      resolveWrite(buildListItem({ checked: true, version: 2 }));
      await pending;
    });
    expect(result.current.state.items[0]).toMatchObject({ checked: true, version: 2 });
  });
});
