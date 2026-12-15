// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { adminUserSchema } from "@offgrid/contracts";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webAdminClient, webSystemClient } from "../../api/web-api-client.js";
import { useSession } from "../../session/use-session.js";
import { AdminPage } from "./admin-page.js";

vi.mock("../../session/use-session.js", () => ({
  useSession: vi.fn(),
}));

vi.mock("../../api/web-api-client.js", () => ({
  webAdminClient: {
    users: vi.fn(),
    instanceSettings: vi.fn(),
    updateInstanceSettings: vi.fn(),
  },
  webSystemClient: {
    update: vi.fn(),
  },
}));

const ANNA = adminUserSchema.parse({
  id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  email: "anna@example.com",
  displayName: "Anna Kowalska",
  instanceRole: "admin",
  status: "active",
  createdAt: "2026-11-01T10:00:00.000Z",
});

const SETTINGS = { registrationOpen: true };

const UPDATE_STATUS = {
  currentVersion: "1.2.3",
  latestVersion: "1.2.3",
  updateAvailable: false,
  updateAllowed: true,
  checkedAt: "2026-11-20T10:00:00.000Z",
  runState: "idle",
  lastRun: null,
  running: false,
  nightlyEnabled: false,
};

const pending = () => new Promise<never>(() => undefined);
const renderAdmin = () =>
  render(
    <MemoryRouter>
      <AdminPage />
    </MemoryRouter>,
  );

describe("AdminPage", () => {
  beforeEach(() => {
    vi.mocked(useSession).mockReturnValue({
      status: "signedIn",
      user: {
        id: ANNA.id,
        displayName: "Anna Kowalska",
        email: "anna@example.com",
        instanceRole: "admin",
      },
      families: [],
      activeFamilyId: null,
    } as ReturnType<typeof useSession>);
    vi.mocked(webSystemClient.update).mockResolvedValue(UPDATE_STATUS as never);
  });

  afterEach(() => {
    cleanup();
    vi.mocked(webAdminClient.users).mockReset();
    vi.mocked(webAdminClient.instanceSettings).mockReset();
  });

  it("shows the admin skeleton without loading text while the page loads", async () => {
    vi.mocked(webAdminClient.users).mockReturnValue(pending() as never);
    vi.mocked(webAdminClient.instanceSettings).mockReturnValue(pending() as never);

    renderAdmin();

    expect(await screen.findByTestId("admin-skeleton")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText(/^Loading [a-z]/)).not.toBeInTheDocument();
  });

  it("shows the sections once the users and settings load", async () => {
    vi.mocked(webAdminClient.users).mockResolvedValue({ users: [ANNA] } as never);
    vi.mocked(webAdminClient.instanceSettings).mockResolvedValue(SETTINGS as never);

    renderAdmin();

    expect(await screen.findByText("Anna Kowalska")).toBeInTheDocument();
    expect(screen.queryByTestId("admin-skeleton")).not.toBeInTheDocument();
  });

  it("shows the failure with a retry that loads the page again", async () => {
    vi.mocked(webAdminClient.users).mockRejectedValueOnce(new Error("down") as never);
    vi.mocked(webAdminClient.instanceSettings).mockResolvedValueOnce(SETTINGS as never);
    renderAdmin();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Admin settings could not be loaded. Try again.",
    );
    let settleUsers!: (value: unknown) => void;
    let settleSettings!: (value: unknown) => void;
    vi.mocked(webAdminClient.users).mockReturnValueOnce(
      new Promise((resolve) => {
        settleUsers = resolve;
      }) as never,
    );
    vi.mocked(webAdminClient.instanceSettings).mockReturnValueOnce(
      new Promise((resolve) => {
        settleSettings = resolve;
      }) as never,
    );

    fireEvent.click(screen.getByTestId("async-resource-retry"));

    expect(await screen.findByTestId("admin-skeleton")).toBeInTheDocument();
    settleUsers({ users: [ANNA] });
    settleSettings(SETTINGS);
    expect(await screen.findByText("Anna Kowalska")).toBeInTheDocument();
    await waitFor(() => expect(webAdminClient.users).toHaveBeenCalledTimes(2));
  });
});
