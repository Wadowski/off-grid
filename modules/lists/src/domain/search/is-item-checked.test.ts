// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { ListItemStatusRow } from "../../types.js";
import { isItemChecked } from "./is-item-checked.js";

const statuses: ListItemStatusRow[] = [
  { listType: "shopping", status: "to_buy", isDone: false, sortOrder: 1 },
  { listType: "shopping", status: "bought", isDone: true, sortOrder: 2 },
];

describe("isItemChecked", () => {
  it("is checked when the status of its list type is a done status", () => {
    expect(isItemChecked(statuses, "shopping", "bought")).toBe(true);
  });

  it("is not checked for an open status", () => {
    expect(isItemChecked(statuses, "shopping", "to_buy")).toBe(false);
  });

  it("is not checked when no status matches its list type", () => {
    expect(isItemChecked(statuses, "general", "bought")).toBe(false);
  });
});
