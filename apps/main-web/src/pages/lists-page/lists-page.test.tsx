// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListsPage } from "./lists-page.js";

vi.mock("../../list-shares/use-list-shared-with-me.js", () => ({
  useListSharedWithMe: () => ({
    status: "ready",
    groups: [],
    refresh: async () => undefined,
    retry: async () => undefined,
  }),
}));

describe("ListsPage", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the lists page with the Lists heading", () => {
    render(<ListsPage />);

    expect(screen.getByTestId("lists-page")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Lists" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ListsPage />);

    const results = await axe.run(container);
    expect(results.violations).toEqual([]);
  });
});
