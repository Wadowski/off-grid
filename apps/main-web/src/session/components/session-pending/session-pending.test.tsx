// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { forgetSignedIn, markSignedIn } from "../../signed-in-marker.js";
import { SessionPending } from "./session-pending.js";

const fetchMock = vi.fn();

const renderPending = () =>
  render(
    <MemoryRouter>
      <SessionPending />
    </MemoryRouter>,
  );

describe("SessionPending", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    cleanup();
    forgetSignedIn();
    vi.unstubAllGlobals();
  });

  it("shows the app shell with a content skeleton when the person was signed in", () => {
    markSignedIn();

    renderPending();

    expect(screen.getByTestId("session-pending")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByTestId("app-nav")).toBeInTheDocument();
    expect(screen.getByTestId("shell-content-skeleton")).toBeInTheDocument();
    expect(screen.getByTestId("user-menu-placeholder")).toBeInTheDocument();
    expect(screen.queryByTestId("auth-card-skeleton")).not.toBeInTheDocument();
  });

  it("makes no request while the shell is a placeholder", () => {
    markSignedIn();

    renderPending();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the auth card skeleton when the person was not signed in", () => {
    renderPending();

    expect(screen.getByTestId("session-pending")).toBeInTheDocument();
    expect(screen.getByTestId("auth-card-skeleton")).toBeInTheDocument();
    expect(screen.queryByTestId("shell-content-skeleton")).not.toBeInTheDocument();
  });
});
