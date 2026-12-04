// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSession } from "../../session/use-session.js";
import type { FamiliesContext } from "../../types.js";
import { FamilySpaceList } from "./family-space-list.js";

vi.mock("../../session/use-session.js", () => ({
  useSession: vi.fn(),
}));

const LAKESIDE = {
  id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  name: "Lakeside",
  role: "admin" as const,
  accent: "blue" as const,
  purpose: "household" as const,
};

const familiesContext = (overrides: Partial<FamiliesContext>): FamiliesContext => ({
  families: [LAKESIDE],
  listStatus: "ready",
  createStatus: "idle",
  submitFamily: vi.fn(async () => true),
  refreshFamilies: vi.fn(async () => undefined),
  ...overrides,
});

const renderList = (context: FamiliesContext) => {
  const tree = (value: FamiliesContext) => (
    <MemoryRouter initialEntries={["/settings/families"]}>
      <Routes>
        <Route element={<Outlet context={value} />}>
          <Route path="settings/families" element={<FamilySpaceList />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
  const view = render(tree(context));
  return { rerenderWith: (next: FamiliesContext) => view.rerender(tree(next)) };
};

describe("FamilySpaceList", () => {
  beforeEach(() => {
    vi.mocked(useSession).mockReturnValue({
      status: "signedIn",
      user: { id: "user-1", displayName: "Test", email: "test@example.com", instanceRole: "user" },
      families: [],
      activeFamilyId: null,
    } as ReturnType<typeof useSession>);
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the family space skeleton without any loading text while the list loads", async () => {
    renderList(familiesContext({ families: [], listStatus: "loading" }));

    expect(await screen.findByTestId("family-spaces-skeleton")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.queryByText(/Loading families/)).not.toBeInTheDocument();
    expect(screen.queryByTestId("family-space-list")).not.toBeInTheDocument();
  });

  it("shows the failure, a retry that reloads the families, and no skeleton", () => {
    const refreshFamilies = vi.fn(async () => undefined);
    renderList(familiesContext({ families: [], listStatus: "failed", refreshFamilies }));

    expect(screen.getByRole("alert")).toHaveTextContent("Your families could not be loaded.");
    expect(screen.queryByTestId("family-spaces-skeleton")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("async-resource-retry"));
    expect(refreshFamilies).toHaveBeenCalledTimes(1);
  });

  it("lists the spaces once they are ready", () => {
    renderList(familiesContext({ listStatus: "ready" }));

    expect(screen.getByTestId("family-space-list")).toHaveTextContent("Lakeside");
    expect(screen.queryByTestId("family-spaces-skeleton")).not.toBeInTheDocument();
  });

  it("does not show the skeleton when the list resolves early", async () => {
    const { rerenderWith } = renderList(familiesContext({ families: [], listStatus: "loading" }));

    rerenderWith(familiesContext({ listStatus: "ready" }));

    expect(screen.queryByTestId("family-spaces-skeleton")).not.toBeInTheDocument();
    expect(await screen.findByTestId("family-space-list")).toBeInTheDocument();
  });

  it("never shows the skeleton when the list starts ready", () => {
    renderList(familiesContext({ listStatus: "ready" }));

    expect(screen.queryByTestId("family-spaces-skeleton")).not.toBeInTheDocument();
  });
});
