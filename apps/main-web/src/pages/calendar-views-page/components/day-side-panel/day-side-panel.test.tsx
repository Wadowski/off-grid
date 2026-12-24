// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../../../../test-support/json-response.js";
import { DaySidePanel } from "./day-side-panel.js";

const stubAgenda = (status: number, days: unknown[]) => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      status === 200
        ? jsonResponse({
            status: 200,
            body: { view: "agenda", startDate: "2025-10-23", endDate: "2025-10-29", days },
          })
        : jsonResponse({ status, body: { code: "INTERNAL", message: "boom" } }),
    ),
  );
};

const renderPanel = (todayDate: string) =>
  render(
    <MemoryRouter>
      <DaySidePanel
        date="2025-10-23"
        todayDate={todayDate}
        events={[]}
        hidden={new Set<string>()}
        timeZone="UTC"
        now={new Date("2025-10-23T08:00:00Z")}
      />
    </MemoryRouter>,
  );

describe("DaySidePanel", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("says when nothing is left on the day and nothing follows", async () => {
    stubAgenda(200, [{ date: "2025-10-24", events: [] }]);
    renderPanel("2025-10-23");

    expect(screen.getByText("Nothing else on this day.")).toBeInTheDocument();
    expect(await screen.findByText("Nothing the next day.")).toBeInTheDocument();
    expect(within(screen.getByTestId("day-tomorrow")).getByText("Tomorrow")).toBeInTheDocument();
  });

  it("names the following day by its date when the day shown is not today", () => {
    stubAgenda(200, []);
    renderPanel("2025-10-01");

    expect(screen.getByText("Friday, October 24")).toBeInTheDocument();
    expect(screen.queryByText("Tomorrow")).not.toBeInTheDocument();
  });

  it("offers a retry when the following day cannot be loaded", async () => {
    stubAgenda(500, []);
    renderPanel("2025-10-23");

    expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.queryByText("Nothing the next day.")).not.toBeInTheDocument();
  });
});
