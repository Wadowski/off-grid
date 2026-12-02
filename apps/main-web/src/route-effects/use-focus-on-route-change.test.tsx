// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, render, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";
import { createMemoryRouter, RouterProvider, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { useFocusOnRouteChange } from "./use-focus-on-route-change.js";

const FocusProbe = () => {
  useFocusOnRouteChange();
  return null;
};

const SlowHeading = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 0);
    return () => clearTimeout(timer);
  }, []);
  return isLoaded ? <h1>Files</h1> : <p>Loading</p>;
};

const SlowHeadingPage = () => {
  const { pathname } = useLocation();
  return (
    <main>
      {pathname === "/files" ? <SlowHeading /> : <h1>Calendar</h1>}
      <FocusProbe />
    </main>
  );
};

const renderWithSlowHeading = (entries: string[]) => {
  const router = createMemoryRouter([{ path: "*", element: <SlowHeadingPage /> }], {
    initialEntries: entries,
  });
  render(<RouterProvider router={router} />);
  return router;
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

  it("moves focus to the heading once it renders after a loading state", async () => {
    const router = renderWithSlowHeading(["/calendar"]);
    await act(async () => {
      await router.navigate("/files");
    });
    await waitFor(() => expect(document.activeElement?.tagName).toBe("H1"));
    expect(document.activeElement?.textContent).toBe("Files");
  });

  it("does not move focus when only the query changes", async () => {
    const router = renderAt(["/calendar"], 0);
    await act(async () => {
      await router.navigate("/calendar?view=week");
    });
    expect(document.activeElement).toBe(document.body);
  });
});
