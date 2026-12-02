// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "react-error-boundary";
import { lazyPage } from "../lazy-page/lazy-page.js";
import { RouteChunkBoundary } from "./route-chunk-boundary.js";

const LoadedPage = () => <h1>Loaded page</h1>;

const pendingGroup = () => new Promise<Record<"Page", typeof LoadedPage>>(() => undefined);

describe("RouteChunkBoundary", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("shows the route fallback while the page code is loading", () => {
    const Page = lazyPage(pendingGroup, "Page");
    render(
      <RouteChunkBoundary variant="page">
        <Page />
      </RouteChunkBoundary>,
    );
    expect(screen.getByTestId("route-fallback")).toBeInTheDocument();
  });

  it("renders the page once its code has loaded", async () => {
    const Page = lazyPage(async () => ({ Page: LoadedPage }), "Page");
    render(
      <RouteChunkBoundary variant="page">
        <Page />
      </RouteChunkBoundary>,
    );
    expect(await screen.findByRole("heading", { name: "Loaded page" })).toBeInTheDocument();
  });

  it("shows the chunk failure and loads the page again when retried", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let chunkIsAvailable = false;
    const Page = lazyPage(async () => {
      if (!chunkIsAvailable) {
        throw new TypeError("Failed to fetch dynamically imported module: /assets/page.js");
      }
      return { Page: LoadedPage };
    }, "Page");
    render(
      <RouteChunkBoundary variant="page">
        <Page />
      </RouteChunkBoundary>,
    );
    expect(await screen.findByTestId("chunk-load-failed")).toBeInTheDocument();
    chunkIsAvailable = true;
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Loaded page" })).toBeInTheDocument();
  });

  it("passes other errors on to the boundary above instead of showing the chunk failure", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const Broken = lazyPage(
      async () => ({
        Page: () => {
          throw new Error("Render failed");
        },
      }),
      "Page",
    );
    render(
      <ErrorBoundary fallback={<p>Outer error view</p>}>
        <RouteChunkBoundary variant="page">
          <Broken />
        </RouteChunkBoundary>
      </ErrorBoundary>,
    );
    expect(await screen.findByText("Outer error view")).toBeInTheDocument();
    expect(screen.queryByTestId("chunk-load-failed")).not.toBeInTheDocument();
  });
});
