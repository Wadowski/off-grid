// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  captureScreen,
  isScreenUrl,
  screenNameFor,
  screenOptionsFor,
  screenPath,
  slug,
} from "./screenshots.js";

const DESKTOP = { width: 1280, height: 800 };

const fakePage = (failScreenshotOnMobile = false) => {
  let viewport = DESKTOP;
  const colorSchemes: string[] = [];
  const page = {
    viewportSize: () => viewport,
    setViewportSize: async (next: typeof DESKTOP) => {
      viewport = next;
    },
    emulateMedia: async (options: { colorScheme: string }) => {
      colorSchemes.push(options.colorScheme);
    },
    evaluate: async () => undefined,
    waitForFunction: async () => undefined,
    screenshot: async () => {
      if (failScreenshotOnMobile && viewport.width < DESKTOP.width) {
        throw new Error("screenshot failed");
      }
      return Buffer.alloc(0);
    },
  };
  return { page: page as unknown as Page, colorSchemes, viewport: () => viewport };
};

describe("screenshots", () => {
  it("turns titles into file-safe slugs", () => {
    expect(slug("First person sets up the server!")).toBe("first-person-sets-up-the-server");
    expect(slug("???")).toBe("screen");
  });

  it("groups screens by feature", () => {
    expect(screenPath("Create account screen", "Weak password")).toMatch(
      /create-account-screen\/weak-password\.png$/,
    );
  });

  it("names a screen by its route without the query", () => {
    expect(screenNameFor("http://127.0.0.1:3000/calendar/day?date=2026-03-02", [])).toBe(
      "/calendar/day",
    );
  });

  it("gives one key to a record page for every record", () => {
    expect(
      screenNameFor("http://127.0.0.1:3000/calendar/26a199db-f2c6-4cd4-bdf2-efcd71d7a30f", []),
    ).toBe(
      screenNameFor("http://127.0.0.1:3000/calendar/4888a260-2993-47fb-9aa7-853a975fd735", []),
    );
    expect(
      screenNameFor("http://127.0.0.1:3000/calendar/26a199db-f2c6-4cd4-bdf2-efcd71d7a30f", []),
    ).toBe("/calendar/:id");
  });

  it("skips a page that never navigated", () => {
    expect(isScreenUrl("about:blank")).toBe(false);
    expect(isScreenUrl("http://127.0.0.1:5173/calendar/day")).toBe(true);
  });

  it("gives one name to one route with different dates", () => {
    expect(screenNameFor("http://127.0.0.1:3000/calendar/day?date=2026-03-03", ["@ui"])).toBe(
      screenNameFor("http://127.0.0.1:3000/calendar/day?date=2026-03-02", []),
    );
  });

  it("lets a @screen tag override the route", () => {
    expect(
      screenNameFor("http://127.0.0.1:3000/sign-in?error=1", ["@ui", "@screen:sign-in error"]),
    ).toBe("sign-in error");
    expect(screenNameFor("http://127.0.0.1:3000/sign-in", ["@screen:sign-in error"])).not.toBe(
      screenNameFor("http://127.0.0.1:3000/sign-in", []),
    );
  });

  it("keeps theme and width in the file path", () => {
    const feature = "Calendar views";
    const paths = [
      screenPath(feature, "/calendar/day"),
      screenPath(feature, "/calendar/day mobile"),
      screenPath(feature, "/calendar/day dark"),
      screenPath(feature, "/calendar/day dark mobile"),
    ];
    expect(new Set(paths).size).toBe(4);
    expect(paths[3]).toMatch(/calendar-views\/calendar-day-dark-mobile\.png$/);
  });

  it("captures phone variants unless the scenario is tagged desktop only", () => {
    expect(screenOptionsFor(["@ui", "@screen:files-actions-menu"])).toEqual({ phone: true });
    expect(
      screenOptionsFor(["@ui", "@screen:files-grid-actions-menu", "@screen-desktop-only"]),
    ).toEqual({ phone: false });
  });

  describe("capturing a screen", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    const captureInto = async (page: Page, feature: string): Promise<void> => {
      vi.stubEnv("E2E_SCREENSHOTS", "1");
      vi.stubEnv("E2E_SCREENSHOTS_DIR", await mkdtemp(join(tmpdir(), "screens-")));
      await captureScreen(page, "restore check", feature);
    };

    it("leaves the viewport and colour scheme as it found them", async () => {
      const fake = fakePage();
      await captureInto(fake.page, "restore feature");
      expect(fake.viewport()).toEqual(DESKTOP);
      expect(fake.colorSchemes.at(-1)).toBe("light");
    });

    it("restores the viewport when a phone capture fails", async () => {
      const fake = fakePage(true);
      await expect(captureInto(fake.page, "failing feature")).rejects.toThrow("screenshot failed");
      expect(fake.viewport()).toEqual(DESKTOP);
      expect(fake.colorSchemes.at(-1)).toBe("light");
    });
  });
});
