// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { prefetchRoute } from "../prefetch-route/prefetch-route.js";
import { ROUTE_GROUP_LOADERS } from "../route-groups/route-group-loaders.js";
import { usePrefetchOnIntent } from "./use-prefetch-on-intent.js";

vi.mock("../prefetch-route/prefetch-route.js", () => ({ prefetchRoute: vi.fn() }));

const PrefetchProbe = () => {
  usePrefetchOnIntent();
  return (
    <nav>
      <a href="/calendar/month">Month</a>
      <a href="https://example.org/calendar">Elsewhere</a>
      <a>No target</a>
      <button type="button">Save</button>
    </nav>
  );
};

const dispatchOn = (selector: string, type: string): void => {
  const element = document.querySelector(selector);
  act(() => {
    element?.dispatchEvent(new Event(type, { bubbles: true }));
  });
};

describe("usePrefetchOnIntent", () => {
  beforeEach(() => {
    render(<PrefetchProbe />);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("prefetches the group of an app link on pointer hover", () => {
    dispatchOn('a[href="/calendar/month"]', "mouseover");
    expect(prefetchRoute).toHaveBeenCalledWith(ROUTE_GROUP_LOADERS.calendar);
  });

  it("prefetches the group of an app link on keyboard focus", () => {
    dispatchOn('a[href="/calendar/month"]', "focusin");
    expect(prefetchRoute).toHaveBeenCalledWith(ROUTE_GROUP_LOADERS.calendar);
  });

  it("does not prefetch for a link to another origin", () => {
    dispatchOn('a[href^="https://"]', "mouseover");
    expect(prefetchRoute).not.toHaveBeenCalled();
  });

  it("does not prefetch for a link without an href or for other elements", () => {
    dispatchOn("a:not([href])", "mouseover");
    dispatchOn("button", "focusin");
    expect(prefetchRoute).not.toHaveBeenCalled();
  });
});
