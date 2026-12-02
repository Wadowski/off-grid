// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { signedInStartup } from "../../test-support/signed-in-startup.js";
import { stubApi } from "../../test-support/stub-api.js";

let App: typeof import("../../app.js").App;

const LAKESIDE = {
  id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
  name: "Lakeside",
  role: "admin",
  accent: "blue",
  purpose: "household",
};

const holdFamiliesList = () => {
  const release: { run: () => void } = { run: () => undefined };
  const gate = new Promise<void>((resolve) => {
    release.run = resolve;
  });
  const inner = fetch;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const isFamilyList =
      (init?.method ?? "GET") === "GET" &&
      new URL(String(input), "http://localhost").pathname.endsWith("/families");
    if (isFamilyList) {
      await gate;
    }
    return inner(input, init);
  });
  return release.run;
};

describe("app shell", () => {
  beforeEach(async () => {
    vi.resetModules();
    ({ App } = await import("../../app.js"));
    window.history.pushState({}, "", "/");
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders landmarks and has no axe violations", async () => {
    stubApi([
      ...signedInStartup(),
      {
        status: 200,
        body: {
          families: [
            {
              id: "9f1c2a4e-8d3b-4c6a-9e2f-1a2b3c4d5e6f",
              name: "Lakeside",
              role: "admin",
              accent: "blue",
              purpose: "household",
            },
          ],
        },
      },
    ]);
    const { container } = render(<App />);
    await screen.findByTestId("family-space-row");

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByTestId("app-nav")).toBeInTheDocument();
    expect(screen.getByTestId("header-bell")).toBeEnabled();
    expect(screen.getByTestId("header-bell")).toHaveAccessibleName("Notifications");

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  }, 15_000);

  it("keeps the header, navigation and sidebar while families load and shows a content skeleton", async () => {
    stubApi([...signedInStartup(), { status: 200, body: { families: [LAKESIDE] } }]);
    const release = holdFamiliesList();
    render(<App />);

    await screen.findByTestId("app-nav");
    await waitFor(() => expect(screen.queryByTestId("session-pending")).not.toBeInTheDocument());
    const header = screen.getByRole("banner");

    expect(screen.getByTestId("app-nav")).toBeInTheDocument();
    expect(screen.getByTestId("mobile-tab-bar")).toBeInTheDocument();
    expect(within(screen.getByRole("main")).getByTestId("shell-content-skeleton")).toBeVisible();
    expect(screen.queryByTestId("family-space-row")).not.toBeInTheDocument();

    release();
    await screen.findByTestId("family-space-row");

    expect(screen.queryByTestId("shell-content-skeleton")).not.toBeInTheDocument();
    expect(screen.getByRole("banner")).toBe(header);
  }, 15_000);
});
