// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { expect, type Page } from "@playwright/test";

const DEFAULT_DIR = fileURLToPath(new URL("../artifacts/screens", import.meta.url));

export const screenshotsEnabled = (): boolean => process.env.E2E_SCREENSHOTS === "1";

export const slug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "screen";

export const screenPath = (feature: string, name: string): string =>
  `${process.env.E2E_SCREENSHOTS_DIR ?? DEFAULT_DIR}/${slug(feature)}/${slug(name)}.png`;

const MOBILE_VIEWPORT = { width: 390, height: 844 };

type Theme = "light" | "dark";

const SCREEN_TAG = "@screen:";

const UUID_SEGMENT = /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=\/|$)/gi;

export const screenNameFor = (url: string, tags: readonly string[]): string => {
  const screenTag = tags.find((tag) => tag.startsWith(SCREEN_TAG));
  if (screenTag !== undefined) {
    return screenTag.slice(SCREEN_TAG.length);
  }
  return new URL(url).pathname.replace(UUID_SEGMENT, "/:id");
};

export const isScreenUrl = (url: string): boolean => url.startsWith("http");

const DESKTOP_ONLY_TAG = "@screen-desktop-only";

export const screenOptionsFor = (tags: readonly string[]): { phone: boolean } => ({
  phone: !tags.includes(DESKTOP_ONLY_TAG),
});

const screenKey = (feature: string, screen: string): string => `${slug(feature)}/${slug(screen)}`;

const shotName = (name: string, theme: Theme, mobile: boolean): string =>
  [name, theme === "dark" ? "dark" : undefined, mobile ? "mobile" : undefined]
    .filter((part): part is string => part !== undefined)
    .join(" ");

const captured = new Set<string>();

const nextFrame = (page: Page): Promise<void> =>
  page.evaluate("new Promise((resolve) => requestAnimationFrame(() => resolve()))");

const captureDesktop = async (
  page: Page,
  name: string,
  feature: string,
  theme: Theme,
  prepare: (() => Promise<void>) | undefined,
): Promise<string> => {
  await page.emulateMedia({ colorScheme: theme });
  await nextFrame(page);
  await prepare?.();
  const path = screenPath(feature, shotName(name, theme, false));
  await page.screenshot({ path, fullPage: true });
  return path;
};

const restoreViewport = async (
  page: Page,
  viewport: { width: number; height: number } | null,
): Promise<void> => {
  if (viewport === null) {
    return;
  }
  await page.setViewportSize(viewport);
  await nextFrame(page);
  await nextFrame(page);
};

const captureMobile = async (
  page: Page,
  name: string,
  feature: string,
  theme: Theme,
  prepare: (() => Promise<void>) | undefined,
): Promise<void> => {
  const desktopViewport = page.viewportSize();
  try {
    await page.emulateMedia({ colorScheme: theme });
    await page.setViewportSize(MOBILE_VIEWPORT);
    await page
      .waitForFunction("document.documentElement.scrollWidth <= window.innerWidth", undefined, {
        timeout: 10_000,
      })
      .catch(async (error: unknown) => {
        // TEMPORARY DIAGNOSTIC (OG-253): log what overflows the phone viewport.
        const wide = await page.evaluate(() =>
          Array.from(document.querySelectorAll("body *"))
            .map((el) => ({ el, right: el.getBoundingClientRect().right }))
            .filter(({ right }) => right > window.innerWidth + 1)
            .slice(0, 15)
            .map(
              ({ el, right }) =>
                `${Math.round(right)} ${el.tagName.toLowerCase()} testid=${el.getAttribute("data-testid") ?? "-"} class=${(el.getAttribute("class") ?? "").slice(0, 60)} text=${(el.textContent ?? "").slice(0, 40)}`,
            ),
        );
        console.log(`OVERFLOW[${name}] innerWidth=${window.innerWidth} scrollWidth=`, wide);
        throw error;
      });
    await prepare?.();
    await page.screenshot({
      path: screenPath(feature, shotName(name, theme, true)),
      fullPage: true,
    });
  } finally {
    await restoreViewport(page, desktopViewport);
  }
};

export const settleFolderContents = async (page: Page): Promise<void> => {
  await nextFrame(page);
  await nextFrame(page);
  await expect(page.getByTestId("files-folder-loading")).toHaveCount(0, { timeout: 15_000 });
};

export async function captureScreen(
  page: Page,
  name: string,
  feature = "adhoc",
  prepare?: () => Promise<void>,
  options: { phone?: boolean } = {},
): Promise<string | undefined> {
  if (!screenshotsEnabled()) {
    return undefined;
  }
  const key = screenKey(feature, name);
  const lightPath = screenPath(feature, shotName(name, "light", false));
  if (captured.has(key)) {
    return lightPath;
  }
  captured.add(key);
  const phone = options.phone ?? true;
  await mkdir(screenPath(feature, name).split("/").slice(0, -1).join("/"), { recursive: true });
  try {
    const path = await captureDesktop(page, name, feature, "light", prepare);
    await captureDesktop(page, name, feature, "dark", prepare);
    if (phone) {
      await captureMobile(page, name, feature, "light", prepare);
      await captureMobile(page, name, feature, "dark", prepare);
    }
    return path;
  } finally {
    await page.emulateMedia({ colorScheme: "light" });
  }
}
