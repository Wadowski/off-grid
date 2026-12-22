// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListsIndexRedirect } from "./lists-index-redirect.js";

const phone = vi.hoisted(() => ({ value: false }));

vi.mock("../../../../media/use-media-query.js", () => ({ useMediaQuery: () => phone.value }));
vi.mock("../../../lists-collections-page/lists-collections-page.js", () => ({
  ListsCollectionsPage: () => <div data-testid="lists-collections-page-stub" />,
}));

const renderAtLists = () =>
  render(
    <MemoryRouter initialEntries={["/lists"]}>
      <Routes>
        <Route path="/lists" element={<ListsIndexRedirect />} />
        <Route path="/lists/all" element={<div data-testid="all-lists" />} />
      </Routes>
    </MemoryRouter>,
  );

describe("ListsIndexRedirect", () => {
  afterEach(() => {
    cleanup();
    phone.value = false;
  });

  it("shows the collections on a phone", () => {
    phone.value = true;

    renderAtLists();

    expect(screen.getByTestId("lists-collections-page-stub")).toBeVisible();
  });

  it("redirects to all lists on a desktop", () => {
    renderAtLists();

    expect(screen.getByTestId("all-lists")).toBeVisible();
  });
});
