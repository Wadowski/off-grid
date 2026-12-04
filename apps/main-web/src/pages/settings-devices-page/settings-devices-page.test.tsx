// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webAuthClient } from "../../api/web-api-client.js";
import { SettingsDevicesPage } from "./settings-devices-page.js";

vi.mock("../../api/web-api-client.js", () => ({
  webAuthClient: {
    sessions: vi.fn(),
    endSession: vi.fn(),
    signOutOtherSessions: vi.fn(),
  },
}));

const CURRENT = {
  id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  deviceLabel: "This laptop",
  createdAt: "2026-11-01T10:00:00.000Z",
  lastUsedAt: "2026-11-20T10:00:00.000Z",
  current: true,
};
const PHONE = {
  id: "0a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d",
  deviceLabel: "Kitchen tablet",
  createdAt: "2026-11-02T10:00:00.000Z",
  lastUsedAt: "2026-11-19T10:00:00.000Z",
  current: false,
};

const renderDevices = () =>
  render(
    <MemoryRouter>
      <SettingsDevicesPage />
    </MemoryRouter>,
  );

const pending = () => new Promise<never>(() => undefined);
const later = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 300));

describe("SettingsDevicesPage", () => {
  beforeEach(() => {
    vi.mocked(webAuthClient.sessions).mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the device row skeleton without loading text while the devices load", async () => {
    vi.mocked(webAuthClient.sessions).mockReturnValue(pending());

    renderDevices();

    expect(await screen.findByTestId("settings-devices-skeleton")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.queryByText(/Loading devices/)).not.toBeInTheDocument();
  });

  it("lists the devices once they load", async () => {
    vi.mocked(webAuthClient.sessions).mockResolvedValue({ sessions: [CURRENT, PHONE] });

    renderDevices();

    expect(await screen.findByTestId("settings-device-list")).toHaveTextContent("Kitchen tablet");
    expect(screen.queryByTestId("settings-devices-skeleton")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign out of all other devices" }),
    ).toBeInTheDocument();
  });

  it("says when no other device is signed in", async () => {
    vi.mocked(webAuthClient.sessions).mockResolvedValue({ sessions: [CURRENT] });

    renderDevices();

    expect(await screen.findByText("No other devices are signed in.")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Sign out of all other devices" }),
    ).not.toBeInTheDocument();
  });

  it("shows the failure with a retry that loads the devices again", async () => {
    vi.mocked(webAuthClient.sessions).mockRejectedValueOnce(new Error("down"));
    renderDevices();
    expect(await screen.findByRole("alert")).toHaveTextContent("Your devices could not be loaded.");
    vi.mocked(webAuthClient.sessions).mockReturnValueOnce(
      later({ sessions: [CURRENT, PHONE] }) as never,
    );

    fireEvent.click(screen.getByTestId("async-resource-retry"));

    expect(await screen.findByTestId("settings-devices-skeleton")).toBeInTheDocument();
    expect(await screen.findByTestId("settings-device-list")).toHaveTextContent("Kitchen tablet");
    await waitFor(() => expect(webAuthClient.sessions).toHaveBeenCalledTimes(2));
  });
});
