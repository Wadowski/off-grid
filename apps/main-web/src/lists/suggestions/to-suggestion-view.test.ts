// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toSuggestionView } from "./to-suggestion-view.js";

const result = { listId: "l1", query: "oat", items: [{ text: "Oat milk", useCount: 2 }] };
const input = { query: "oat", allowed: true, result, dismissed: false };

describe("toSuggestionView", () => {
  it("is closed when the text cannot be searched or the person closed it", () => {
    expect(toSuggestionView({ ...input, allowed: false }).view.kind).toBe("closed");
    expect(toSuggestionView({ ...input, dismissed: true }).view.kind).toBe("closed");
  });

  it("is loading before the first answer", () => {
    expect(toSuggestionView({ ...input, result: null }).view.kind).toBe("loading");
  });

  it("is closed when the answer for this text has no matches", () => {
    expect(toSuggestionView({ ...input, result: { ...result, items: [] } }).view.kind).toBe(
      "closed",
    );
  });

  it("lists the matches as current", () => {
    expect(toSuggestionView(input)).toEqual({
      view: {
        kind: "list",
        items: [{ key: "Oat milk", label: "Oat milk", match: { start: 0, end: 3 }, useCount: 2 }],
      },
      current: true,
    });
  });

  it("keeps older matches, not current, while the text has moved on", () => {
    const view = toSuggestionView({ ...input, query: "oat m" });

    expect(view.view.kind).toBe("list");
    expect(view.current).toBe(false);
  });
});
