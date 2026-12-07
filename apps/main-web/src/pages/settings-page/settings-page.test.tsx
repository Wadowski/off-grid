// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webSystemClient } from "../../api/web-api-client.js";
import { useSession } from "../../session/use-session.js";
import { SettingsPage } from "./settings-page.js";

vi.mock("../../session/use-session.js", () => ({
  useSession: vi.fn(),
}));

vi.mock("../../api/web-api-client.js", () => ({
  webSystemClient: { version: vi.fn() },
}));

const sessionAs = (instanceRole: "admin" | "member") => ({
  status: "signedIn",
  user: { id: "user-1", displayName: "Test", email: "test@example.com", instanceRole },
});

const renderSettingsAs = (instanceRole: "admin" | "member") => {
  vi.mocked(useSession).mockReturnValue(sessionAs(instanceRole) as ReturnType<typeof useSession>);
  vi.mocked(webSystemClient.version).mockResolvedValue({ version: "1.2.3" });
  render(
    <MemoryRouter>
      <SettingsPage />
    </MemoryRouter>,
  );
};

describe("SettingsPage", () => {
  beforeEach(() => {
    vi.mocked(webSystemClient.version).mockReset();
  });

  it("offers the admin settings link to an admin", () => {
    renderSettingsAs("admin");

    expect(screen.getByText("Administration", { exact: true })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Admin settings/ })).toHaveAttribute("href", "/admin");
  });

  it("does not show the administration section to a member", () => {
    renderSettingsAs("member");

    expect(screen.queryByText("Administration", { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Admin settings/ })).not.toBeInTheDocument();
  });
});
