// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { prefetchRoute } from "./prefetch-route.js";

const resolvedGroup = () => Promise.resolve({});
const rejectedGroup = () =>
  Promise.reject(new TypeError("Failed to fetch dynamically imported module"));

describe("prefetchRoute", () => {
  it("loads a group once however many times it is asked for", () => {
    const loadGroup = vi.fn(resolvedGroup);
    prefetchRoute(loadGroup);
    prefetchRoute(loadGroup);
    expect(loadGroup).toHaveBeenCalledTimes(1);
  });

  it("does not raise an error when the load fails", async () => {
    const loadGroup = vi.fn(rejectedGroup);
    prefetchRoute(loadGroup);
    await Promise.resolve();
    expect(loadGroup).toHaveBeenCalledTimes(1);
  });

  it("tries the load again after an earlier load failed", async () => {
    const loadGroup = vi.fn(rejectedGroup);
    prefetchRoute(loadGroup);
    await new Promise((resolve) => setTimeout(resolve, 0));
    prefetchRoute(loadGroup);
    expect(loadGroup).toHaveBeenCalledTimes(2);
  });
});
