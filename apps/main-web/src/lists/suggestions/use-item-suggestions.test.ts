// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { LIST_ITEM_SUGGESTION_DEBOUNCE_MS } from "./constants.js";
import { useItemSuggestions } from "./use-item-suggestions.js";

const pageOf = (text: string) => ({ items: [{ text, useCount: 1 }], nextCursor: null });

const passDebounce = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(LIST_ITEM_SUGGESTION_DEBOUNCE_MS);
  });

const renderSuggestions = (text: string) => {
  const hook = renderHook(({ value }) => useItemSuggestions("l1", value), {
    initialProps: { value: "" },
  });
  hook.rerender({ value: text });
  return hook;
};

describe("useItemSuggestions", () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("asks once after the text rests and answers for that text", async () => {
    const list = vi
      .spyOn(webListsClient, "listItemSuggestions")
      .mockResolvedValue(pageOf("Oat milk"));
    const { result, rerender } = renderSuggestions("o");

    rerender({ value: "oa " });
    await passDebounce();

    expect(list).toHaveBeenCalledTimes(1);
    expect(list).toHaveBeenCalledWith("l1", { q: "oa", limit: 5 });
    expect(result.current.result?.query).toBe("oa");
  });

  it.each(["   ", "a".repeat(101)])("does not ask for %j", async (text) => {
    const list = vi.spyOn(webListsClient, "listItemSuggestions");
    const { result } = renderSuggestions(text);

    await passDebounce();

    expect(list).not.toHaveBeenCalled();
    expect(result.current.allowed).toBe(false);
  });

  it("drops an answer that arrives after a newer question", async () => {
    let answerFirst: (page: ReturnType<typeof pageOf>) => void = () => undefined;
    vi.spyOn(webListsClient, "listItemSuggestions")
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            answerFirst = resolve;
          }),
      )
      .mockResolvedValue(pageOf("Oat bread"));
    const { result, rerender } = renderSuggestions("oa");
    await passDebounce();

    rerender({ value: "oat b" });
    await passDebounce();
    await act(async () => answerFirst(pageOf("Oat milk")));

    expect(result.current.result?.items[0]?.text).toBe("Oat bread");
  });

  it("answers with no matches when the request fails", async () => {
    vi.spyOn(webListsClient, "listItemSuggestions").mockRejectedValue(new Error("offline"));
    const { result } = renderSuggestions("oat");

    await passDebounce();

    expect(result.current.result?.items).toEqual([]);
  });
});
