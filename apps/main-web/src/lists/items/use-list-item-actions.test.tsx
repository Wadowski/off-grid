// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { ApiError } from "@offgrid/api-client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { buildListItem, ITEM_ID, LIST_ID } from "./test/list-item-fixtures.js";
import { useListItemActions } from "./use-list-item-actions.js";
import type { ListItemWriteOutcome } from "./types.js";

const showToast = vi.fn();

vi.mock("../../toasts/use-toast.js", () => ({
  useToast: () => ({ showToast, dismissToast: vi.fn() }),
}));
vi.mock("../../api/web-api-client.js", () => ({
  webListsClient: {
    setListItemChecked: vi.fn(),
    updateListItem: vi.fn(),
    trashListItem: vi.fn(),
    restoreListItem: vi.fn(),
    createListItem: vi.fn(),
  },
}));

const mocked = vi.mocked(webListsClient);

const buildWriter = () => ({
  writeItem: vi.fn(
    async (
      _id: string,
      _change: unknown,
      send: (version: number) => Promise<unknown>,
    ): Promise<ListItemWriteOutcome> => {
      await send(1);
      return "saved";
    },
  ),
  removeItem: vi.fn(
    async (_id: string, send: () => Promise<unknown>): Promise<ListItemWriteOutcome> => {
      await send();
      return "saved";
    },
  ),
  insertItem: vi.fn(),
  reload: vi.fn(),
});

describe("useListItemActions", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("checks an item with its version and the done status of its list type", async () => {
    mocked.setListItemChecked.mockResolvedValue(buildListItem({ checked: true }));
    const writer = buildWriter();
    const { result } = renderHook(() => useListItemActions(LIST_ID, writer));

    await act(async () => {
      await result.current.setChecked(buildListItem({ listType: "shopping" }), true);
    });

    expect(writer.writeItem).toHaveBeenCalledWith(
      ITEM_ID,
      { checked: true, status: "bought" },
      expect.any(Function),
    );
    expect(mocked.setListItemChecked).toHaveBeenCalledWith(ITEM_ID, true, 1);
    expect(showToast).not.toHaveBeenCalled();
  });

  it("shows the conflict toast when a write is refused as stale", async () => {
    const writer = buildWriter();
    writer.writeItem.mockResolvedValueOnce("conflict");
    const { result } = renderHook(() => useListItemActions(LIST_ID, writer));

    await act(async () => {
      await result.current.setStatus(buildListItem(), "bought");
    });

    expect(showToast).toHaveBeenCalledWith({ tone: "error", textId: "lists.items.conflict" });
  });

  it("refuses an empty text without writing", async () => {
    const writer = buildWriter();
    const { result } = renderHook(() => useListItemActions(LIST_ID, writer));

    await act(async () => {
      await result.current.setText(buildListItem(), "   ");
    });

    expect(writer.writeItem).not.toHaveBeenCalled();
  });

  it("adds a trimmed item and reports success", async () => {
    mocked.createListItem.mockResolvedValue(buildListItem({ text: "Bread" }));
    const writer = buildWriter();
    const { result } = renderHook(() => useListItemActions(LIST_ID, writer));

    let added = false;
    await act(async () => {
      added = await result.current.add("  Bread ");
    });

    expect(added).toBe(true);
    expect(mocked.createListItem).toHaveBeenCalledWith(LIST_ID, { text: "Bread" });
    expect(writer.insertItem).toHaveBeenCalledTimes(1);
  });

  it("shows an error and reports failure when adding fails", async () => {
    mocked.createListItem.mockRejectedValue(new ApiError(500, "INTERNAL", "down"));
    const writer = buildWriter();
    const { result } = renderHook(() => useListItemActions(LIST_ID, writer));

    let added = true;
    await act(async () => {
      added = await result.current.add("Bread");
    });

    expect(added).toBe(false);
    expect(showToast).toHaveBeenCalledWith({ tone: "error", textId: "lists.items.addFailed" });
  });

  it("moves an item to the trash and offers an undo that restores it", async () => {
    mocked.trashListItem.mockResolvedValue(
      buildListItem({ deletedAt: "2026-01-03T00:00:00.000Z" }),
    );
    mocked.restoreListItem.mockResolvedValue(buildListItem());
    const writer = buildWriter();
    const { result } = renderHook(() => useListItemActions(LIST_ID, writer));

    await act(async () => {
      await result.current.trash(buildListItem());
    });

    expect(mocked.trashListItem).toHaveBeenCalledWith(ITEM_ID);
    const toast = showToast.mock.calls[0]?.[0];
    expect(toast).toMatchObject({ tone: "success", textId: "lists.items.trashed" });
    await act(async () => {
      toast?.action?.onAction();
    });
    expect(mocked.restoreListItem).toHaveBeenCalledWith(ITEM_ID);
  });
});
