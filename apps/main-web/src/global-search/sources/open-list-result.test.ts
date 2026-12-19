// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listIdSchema } from "@offgrid/contracts";
import { describe, expect, it, vi } from "vitest";
import type { SearchNavigation, SearchResultItem } from "../types.js";
import { openListResult } from "./open-list-result.js";

const LIST_ID = listIdSchema.parse("3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f");

const listItem: SearchResultItem = {
  sourceId: "lists",
  key: "lists:list:x",
  title: "Garden plan",
  subtitle: { kind: "listType", listType: "general" },
  iconKind: "list",
  target: { kind: "list", listId: LIST_ID },
};

const navigationSpy = () => {
  const navigateTo = vi.fn<(path: string) => void>();
  const navigation: SearchNavigation = { openEvent: vi.fn(), navigateTo };
  return { navigation, navigateTo };
};

describe("openListResult", () => {
  it("navigates to the list page", () => {
    const { navigation, navigateTo } = navigationSpy();

    openListResult(listItem, navigation);

    expect(navigateTo).toHaveBeenCalledWith(`/lists/all/${LIST_ID}`);
  });
});
