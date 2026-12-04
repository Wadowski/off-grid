// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyMemberSchema } from "@offgrid/contracts";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listFamilyMembers } from "../../families/list-family-members.js";
import { useSession } from "../../session/use-session.js";
import type { FamiliesContext } from "../../types.js";
import { FamilyManagerPage } from "./family-manager-page.js";

vi.mock("../../session/use-session.js", () => ({
  useSession: vi.fn(),
}));

vi.mock("../../families/list-family-members.js", () => ({
  listFamilyMembers: vi.fn(),
}));

const FAMILY_ID = "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f";

const SMITHS = {
  id: FAMILY_ID,
  name: "The Smiths",
  role: "admin" as const,
  accent: "blue" as const,
  purpose: "household" as const,
};

const MEMBER = familyMemberSchema.parse({
  userId: "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
  displayName: "Sam Smith",
  role: "member",
  joinedAt: "2026-11-02T10:00:00.000Z",
});

const context = (overrides: Partial<FamiliesContext>): FamiliesContext => ({
  families: [SMITHS],
  listStatus: "ready",
  createStatus: "idle",
  submitFamily: vi.fn(async () => true),
  refreshFamilies: vi.fn(async () => undefined),
  ...overrides,
});

const renderManager = (value: FamiliesContext) => {
  const tree = (next: FamiliesContext) => (
    <MemoryRouter initialEntries={[`/settings/families/${FAMILY_ID}`]}>
      <Routes>
        <Route element={<Outlet context={next} />}>
          <Route path="settings/families/:familyId" element={<FamilyManagerPage />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
  const view = render(tree(value));
  return { rerenderWith: (next: FamiliesContext) => view.rerender(tree(next)) };
};

const pending = () => new Promise<never>(() => undefined);

describe("FamilyManagerPage loading states", () => {
  beforeEach(() => {
    vi.mocked(useSession).mockReturnValue({
      status: "signedIn",
      user: {
        id: "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
        displayName: "Anna Kowalska",
        email: "anna@example.com",
        instanceRole: "user",
      },
      families: [],
      activeFamilyId: FAMILY_ID,
    } as ReturnType<typeof useSession>);
  });

  afterEach(() => {
    cleanup();
    vi.mocked(listFamilyMembers).mockReset();
  });

  it("shows the member skeleton and the header actions skeleton while loading, without loading text", async () => {
    vi.mocked(listFamilyMembers).mockReturnValue(pending());

    renderManager(context({ listStatus: "loading" }));

    expect(await screen.findByTestId("family-members-skeleton")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.getByTestId("family-manager-actions-skeleton")).toBeInTheDocument();
    expect(screen.queryByText(/Loading members/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Invite someone" })).not.toBeInTheDocument();
  });

  it("lists the members once they load and shows the manage actions for an admin", async () => {
    vi.mocked(listFamilyMembers).mockResolvedValue([MEMBER]);

    renderManager(context({}));

    expect(await screen.findByTestId("family-member-list")).toHaveTextContent("Sam Smith");
    expect(screen.queryByTestId("family-members-skeleton")).not.toBeInTheDocument();
    expect(screen.queryByTestId("family-manager-actions-skeleton")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Manage" })).toBeInTheDocument();
  });

  it("shows the failure with a retry, and the retry shows the skeleton again before the members", async () => {
    vi.mocked(listFamilyMembers).mockRejectedValueOnce(new Error("down"));
    renderManager(context({}));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The members could not be loaded. Try again.",
    );
    vi.mocked(listFamilyMembers).mockReturnValueOnce(pending());

    fireEvent.click(screen.getByTestId("async-resource-retry"));

    expect(await screen.findByTestId("family-members-skeleton")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(listFamilyMembers).toHaveBeenCalledTimes(2);
  });

  it("does not show the members skeleton when the members resolve early", async () => {
    vi.mocked(listFamilyMembers).mockResolvedValue([MEMBER]);
    renderManager(context({}));

    expect(screen.queryByTestId("family-members-skeleton")).not.toBeInTheDocument();
    expect(await screen.findByTestId("family-member-list")).toBeInTheDocument();
  });
});
