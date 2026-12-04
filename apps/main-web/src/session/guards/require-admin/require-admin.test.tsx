// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSession } from "../../use-session.js";
import { RequireAdmin } from "./require-admin.js";

vi.mock("../../use-session.js", () => ({
  useSession: vi.fn(),
}));

const sessionAs = (instanceRole: "admin" | "member") => ({
  status: "signedIn",
  user: { id: "user-1", displayName: "Test", email: "test@example.com", instanceRole },
});

const renderGuardedAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/settings" element={<p>Settings screen</p>} />
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<p>Admin screen</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("RequireAdmin", () => {
  beforeEach(() => {
    vi.mocked(useSession).mockReset();
  });

  it("renders the admin screen for an admin", () => {
    vi.mocked(useSession).mockReturnValue(sessionAs("admin") as ReturnType<typeof useSession>);

    renderGuardedAt("/admin");

    expect(screen.getByText("Admin screen")).toBeInTheDocument();
  });

  it("sends a member to the settings page instead of the admin screen", () => {
    vi.mocked(useSession).mockReturnValue(sessionAs("member") as ReturnType<typeof useSession>);

    renderGuardedAt("/admin");

    expect(screen.getByText("Settings screen")).toBeInTheDocument();
    expect(screen.queryByText("Admin screen")).not.toBeInTheDocument();
  });

  it("shows the content skeleton while the session loads", () => {
    vi.mocked(useSession).mockReturnValue({ status: "loading" } as ReturnType<typeof useSession>);

    renderGuardedAt("/admin");

    expect(screen.getByTestId("shell-content-skeleton")).toBeInTheDocument();
    expect(screen.queryByText("Admin screen")).not.toBeInTheDocument();
    expect(screen.queryByText("Settings screen")).not.toBeInTheDocument();
  });
});
