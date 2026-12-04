// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webSystemClient } from "../../../../api/web-api-client.js";
import { SettingsVersionRow } from "./settings-version-row.js";

vi.mock("../../../../api/web-api-client.js", () => ({
  webSystemClient: { version: vi.fn() },
}));

const versionMock = vi.mocked(webSystemClient.version);

describe("SettingsVersionRow", () => {
  beforeEach(() => {
    versionMock.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the version skeleton with no version text while the version is loading", async () => {
    versionMock.mockReturnValue(new Promise(() => undefined));

    render(<SettingsVersionRow />);

    expect(await screen.findByTestId("settings-version-skeleton")).toBeInTheDocument();
    expect(screen.queryByTestId("settings-version")).not.toBeInTheDocument();
  });

  it("shows the running version once the server has answered", async () => {
    versionMock.mockResolvedValue({ version: "1.2.3" });

    render(<SettingsVersionRow />);

    expect(await screen.findByTestId("settings-version")).toHaveTextContent(
      "Offgrid version 1.2.3",
    );
    expect(screen.queryByTestId("settings-version-skeleton")).not.toBeInTheDocument();
  });

  it("says the version is unavailable with a retry when the server cannot answer", async () => {
    versionMock.mockRejectedValue(new Error("network down"));

    render(<SettingsVersionRow />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Version unavailable");
    expect(screen.getByTestId("async-resource-retry")).toBeEnabled();
  });

  it("loads the version again when the retry is pressed and shows the skeleton meanwhile", async () => {
    versionMock.mockRejectedValueOnce(new Error("network down"));
    render(<SettingsVersionRow />);
    await screen.findByRole("alert");
    versionMock.mockReturnValueOnce(new Promise(() => undefined));

    fireEvent.click(screen.getByTestId("async-resource-retry"));

    expect(await screen.findByTestId("settings-version-skeleton")).toBeInTheDocument();
    await waitFor(() => expect(versionMock).toHaveBeenCalledTimes(2));
  });
});
