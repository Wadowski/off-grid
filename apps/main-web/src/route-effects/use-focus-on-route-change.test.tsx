// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { useFocusOnRouteChange } from "./use-focus-on-route-change.js";

const FocusProbe = () => {
  useFocusOnRouteChange();
  return null;
};

const renderAt = (entries: string[], index: number) => {
  const router = createMemoryRouter(
    [
      {
        path: "*",
        element: (
          <main>
            <h1>Page</h1>
            <FocusProbe />
          </main>
        ),
      },
    ],
    { initialEntries: entries, initialIndex: index },
  );
  render(<RouterProvider router={router} />);
  return router;
};

describe("useFocusOnRouteChange", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
  });

  it("does not move focus on the first render", () => {
    renderAt(["/calendar"], 0);
    expect(document.activeElement).toBe(document.body);
  });

  it("moves focus to the heading when the pathname changes", async () => {
    const router = renderAt(["/calendar"], 0);
    await act(async () => {
      await router.navigate("/files");
    });
    expect(document.activeElement?.tagName).toBe("H1");
  });

  it("does not move focus when only the query changes", async () => {
    const router = renderAt(["/calendar"], 0);
    await act(async () => {
      await router.navigate("/calendar?view=week");
    });
    expect(document.activeElement).toBe(document.body);
  });
});
