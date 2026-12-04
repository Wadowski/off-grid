// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { webBaseUrl } from "./stack.js";
import type { PageColumnMeasurement } from "./types.js";

export const PAGE_COLUMN_WIDTH_PX = 640;
export const CENTERING_TOLERANCE_PX = 1;
export const LAPTOP_VIEWPORT = { width: 1280, height: 900 };
export const PHONE_VIEWPORT = { width: 390, height: 844 };

export const measureContentPage = async (
  page: Page,
  path: string,
): Promise<PageColumnMeasurement> => {
  await page.goto(`${webBaseUrl()}${path}`);
  const columns = page.getByTestId("page-column");
  await expect(columns.first(), `${path} shows a page column`).toBeVisible();
  // A column can be visible before it has a layout box (mid-transition); poll until both are laid out.
  await expect
    .poll(
      async () =>
        (await columns.first().boundingBox()) !== null &&
        (await page.locator("main").first().boundingBox()) !== null,
      { message: `${path} lays out a page column` },
    )
    .toBe(true);
  const columnBox = await columns.first().boundingBox();
  const mainBox = await page.locator("main").first().boundingBox();
  if (columnBox === null || mainBox === null) {
    throw new Error(`${path} has no measurable page column`);
  }
  const scrollsSideways = await page.evaluate<boolean>(
    "document.documentElement.scrollWidth > window.innerWidth",
  );
  return {
    path,
    columnCount: await columns.count(),
    width: columnBox.width,
    leftGap: columnBox.x - mainBox.x,
    rightGap: mainBox.x + mainBox.width - (columnBox.x + columnBox.width),
    scrollsSideways,
  };
};

export const expectSharedCenteredColumn = (
  measurements: readonly PageColumnMeasurement[],
): void => {
  for (const measurement of measurements) {
    expect(measurement.columnCount, `${measurement.path} has one page column`).toBe(1);
    expect(
      Math.abs(measurement.width - PAGE_COLUMN_WIDTH_PX),
      `${measurement.path} column width`,
    ).toBeLessThanOrEqual(CENTERING_TOLERANCE_PX);
    expect(
      Math.abs(measurement.leftGap - measurement.rightGap),
      `${measurement.path} is centered`,
    ).toBeLessThanOrEqual(CENTERING_TOLERANCE_PX);
  }
};

export const expectNoSidewaysScroll = (measurements: readonly PageColumnMeasurement[]): void => {
  for (const measurement of measurements) {
    expect(measurement.scrollsSideways, `${measurement.path} scrolls sideways on a phone`).toBe(
      false,
    );
  }
};
