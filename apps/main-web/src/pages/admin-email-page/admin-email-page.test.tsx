// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webAdminClient } from "../../api/web-api-client.js";
import { useSession } from "../../session/use-session.js";
import { AdminEmailPage } from "./admin-email-page.js";

vi.mock("../../session/use-session.js", () => ({
  useSession: vi.fn(),
}));

vi.mock("../../api/web-api-client.js", () => ({
  webAdminClient: {
    mailSettings: vi.fn(),
    saveMailSettings: vi.fn(),
    sendTestMail: vi.fn(),
  },
}));

const pending = () => new Promise<never>(() => undefined);

const renderMail = () =>
  render(
    <MemoryRouter>
      <AdminEmailPage />
    </MemoryRouter>,
  );

describe("AdminEmailPage", () => {
  beforeEach(() => {
    vi.mocked(useSession).mockReturnValue({
      status: "signedIn",
      user: {
        id: "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
        displayName: "Anna Kowalska",
        email: "anna@example.com",
        instanceRole: "admin",
      },
      families: [],
      activeFamilyId: null,
    } as ReturnType<typeof useSession>);
  });

  afterEach(() => {
    cleanup();
    vi.mocked(webAdminClient.mailSettings).mockReset();
  });

  it("shows the status and form skeletons, keeping the field labels, while mail settings load", async () => {
    vi.mocked(webAdminClient.mailSettings).mockReturnValue(pending() as never);

    renderMail();

    expect(await screen.findByTestId("admin-email-status-skeleton")).toBeInTheDocument();
    expect(screen.getByTestId("admin-email-skeleton")).toBeInTheDocument();
    expect(screen.getByText("Email address")).toBeInTheDocument();
    expect(screen.getByText("App password")).toBeInTheDocument();
    expect(screen.queryByTestId("admin-email-form")).not.toBeInTheDocument();
  });

  it("shows the connected status and the real form once the settings load", async () => {
    vi.mocked(webAdminClient.mailSettings).mockResolvedValue({ configured: true } as never);

    renderMail();

    expect(await screen.findByText("Email is connected")).toBeInTheDocument();
    expect(screen.getByTestId("admin-email-form")).toBeInTheDocument();
    expect(screen.queryByTestId("admin-email-skeleton")).not.toBeInTheDocument();
    expect(screen.queryByTestId("admin-email-status-skeleton")).not.toBeInTheDocument();
  });

  it("shows the status failure with a retry while the form stays usable", async () => {
    vi.mocked(webAdminClient.mailSettings).mockRejectedValueOnce(new Error("down") as never);

    renderMail();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Admin settings could not be loaded. Try again.",
    );
    expect(screen.getByTestId("admin-email-form")).toBeInTheDocument();
    expect(screen.getByTestId("admin-email-address")).toBeEnabled();
  });

  it("loads the mail settings again on retry and shows the skeleton meanwhile", async () => {
    vi.mocked(webAdminClient.mailSettings).mockRejectedValueOnce(new Error("down") as never);
    renderMail();
    await screen.findByRole("alert");
    vi.mocked(webAdminClient.mailSettings).mockReturnValueOnce(pending() as never);

    fireEvent.click(screen.getByTestId("async-resource-retry"));

    expect(await screen.findByTestId("admin-email-status-skeleton")).toBeInTheDocument();
    await waitFor(() => expect(webAdminClient.mailSettings).toHaveBeenCalledTimes(2));
  });
});
