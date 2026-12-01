// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, type FileChooser, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { webBaseUrl } from "../support/stack.js";
import { E2E_UPLOAD_LIMIT_BYTES } from "../support/factories/files.js";
import { UPLOAD_ROUTE } from "../support/upload-route.js";
import { test } from "../support/fixtures.js";
import { personalDriveIdOf } from "./file-versions.steps.js";

const { When, Then } = createBdd(test);

const UPLOAD_TIMEOUT_MS = 15_000;
const PANEL_TIMEOUT_MS = 10_000;
const TABLET_VIEWPORT = { width: 700, height: 1024 };

const heldUploads = new WeakMap<
  Page,
  { readonly promise: Promise<void>; readonly release: () => void }
>();
const fileChoosers = new WeakMap<Page, Promise<FileChooser>>();

const textFile = (name: string, body: string) => ({
  name,
  mimeType: "text/plain",
  buffer: Buffer.from(body),
});

const uploadInput = (page: Page): Locator => page.getByTestId("files-upload-input");

const uploadButton = (page: Page): Locator => page.getByTestId("files-upload-button");

const queueRow = (page: Page, name: string): Locator =>
  page.getByTestId("upload-queue-panel-row").filter({ has: page.getByText(name, { exact: true }) });

const folderRow = (page: Page, name: string): Locator =>
  page
    .getByTestId("file-table-row")
    .filter({ has: page.getByTestId("file-table-name").getByText(name, { exact: true }) });

const holdUploads = async (page: Page): Promise<void> => {
  let release: () => void = () => undefined;
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  heldUploads.set(page, { promise, release });
  await page.route(UPLOAD_ROUTE, async (route) => {
    await promise;
    await route.continue();
  });
};

const uploadNames = async (page: Page, names: readonly string[]): Promise<void> => {
  await uploadInput(page).setInputFiles(names.map((name) => textFile(name, "hello")));
};

When(
  /^Anna uploads the files "([^"]*)" with the Upload button$/,
  async ({ page }, name: string) => {
    await uploadNames(page, [name]);
  },
);

When(
  /^Anna uploads the files "([^"]*)" and "([^"]*)" with the Upload button$/,
  async ({ page }, first: string, second: string) => {
    await uploadNames(page, [first, second]);
  },
);

When(
  /^Anna uploads an oversized file "([^"]*)" together with "([^"]*)" with the Upload button$/,
  async ({ page }, oversized: string, other: string) => {
    const folder = await mkdtemp(join(tmpdir(), "offgrid-oversized-"));
    const oversizedPath = join(folder, oversized);
    const otherPath = join(folder, other);
    await writeFile(oversizedPath, Buffer.alloc(E2E_UPLOAD_LIMIT_BYTES + 1));
    await writeFile(otherPath, "notes");
    try {
      await uploadInput(page).setInputFiles([oversizedPath, otherPath]);
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  },
);

When(
  /^Anna uploads the files "([^"]*)" from the phone top row$/,
  async ({ page }, name: string) => {
    await uploadNames(page, [name]);
  },
);

When(
  /^Anna uploads the files "([^"]*)" with the Upload button while the upload is slow$/,
  async ({ page }, name: string) => {
    await holdUploads(page);
    await uploadNames(page, [name]);
  },
);

When("the upload finishes", async ({ page }) => {
  heldUploads.get(page)?.release();
  await expect(page.getByTestId("upload-queue-panel-clear")).toBeVisible({
    timeout: UPLOAD_TIMEOUT_MS,
  });
});

When("Anna opens her personal drive in the browser", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/files`);
  await page
    .getByRole("navigation", { name: "Drives" })
    .getByRole("link", { name: "Personal", exact: true })
    .click();
  await expect(uploadButton(page)).toBeEnabled({ timeout: UPLOAD_TIMEOUT_MS });
});

When("Anna opens her personal drive on a tablet", async ({ page, world }) => {
  const driveId = await personalDriveIdOf(world, "Anna");
  await page.setViewportSize(TABLET_VIEWPORT);
  await page.goto(`${webBaseUrl()}/files/${driveId}`);
  await expect(uploadInput(page)).toBeAttached({ timeout: UPLOAD_TIMEOUT_MS });
});

When("Anna opens the Calendar page", async ({ page }) => {
  await page.getByRole("link", { name: "Calendar", exact: true }).click();
  await expect(page).toHaveURL(/\/calendar/);
});

When("Anna goes back to the Files page in the app", async ({ page }) => {
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Files", exact: true })
    .click();
  await expect(page).toHaveURL(/\/files/);
  await page
    .getByRole("navigation", { name: "Drives" })
    .getByRole("link", { name: "Personal", exact: true })
    .click();
  await expect(uploadButton(page)).toBeEnabled({ timeout: UPLOAD_TIMEOUT_MS });
});

When("Anna reaches the Upload button with the keyboard and presses Enter", async ({ page }) => {
  await expect(uploadButton(page)).toBeEnabled({ timeout: UPLOAD_TIMEOUT_MS });
  await expect(async () => {
    await uploadButton(page).focus();
    await expect(uploadButton(page)).toBeFocused({ timeout: 500 });
  }).toPass({ timeout: UPLOAD_TIMEOUT_MS });
  fileChoosers.set(page, page.waitForEvent("filechooser"));
  await page.keyboard.press("Enter");
});

When("Anna expands the upload sheet", async ({ page }) => {
  const toggle = page.getByTestId("upload-queue-panel-toggle");
  if ((await toggle.getAttribute("aria-expanded")) === "false") {
    await toggle.click();
  }
});

When("Anna presses Escape in the upload sheet", async ({ page }) => {
  const toggle = page.getByTestId("upload-queue-panel-toggle");
  await toggle.focus();
  await page.keyboard.press("Escape");
});

When("Anna clears the finished uploads", async ({ page }) => {
  await page.getByTestId("upload-queue-panel-clear").click();
});

Then(/^the upload queue shows "([^"]*)" as uploaded$/, async ({ page }, name: string) => {
  await expect(queueRow(page, name).first()).toHaveAttribute("data-status", "done", {
    timeout: UPLOAD_TIMEOUT_MS,
  });
});

Then(
  /^the upload queue shows "([^"]*)" as failed with "([^"]*)"$/,
  async ({ page }, name: string, reason: string) => {
    const row = page.getByTestId("upload-queue-panel-row").filter({ hasText: name });
    await expect(row).toHaveAttribute("data-status", "failed", { timeout: UPLOAD_TIMEOUT_MS });
    await expect(row).toContainText(reason);
  },
);

Then("the floating upload panel is not shown", async ({ page }) => {
  await expect(page.getByTestId("upload-queue-panel")).toHaveCount(0);
});

Then(/^the folder lists the file "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(folderRow(page, name)).toBeVisible({ timeout: UPLOAD_TIMEOUT_MS });
});

Then(/^the folder does not list the file "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(folderRow(page, name)).toHaveCount(0);
});

Then(/^the floating upload panel shows "([^"]*)" as uploaded$/, async ({ page }, name: string) => {
  await expect(
    page.getByTestId("upload-queue-panel-row").filter({ hasText: name }),
  ).toHaveAttribute("data-status", "done", { timeout: UPLOAD_TIMEOUT_MS });
});

Then("the floating upload panel is shown", async ({ page }) => {
  await expect(page.getByTestId("upload-queue-panel")).toBeVisible({ timeout: PANEL_TIMEOUT_MS });
});

Then("the floating upload panel is in the corner", async ({ page }) => {
  await expect(page.getByTestId("upload-queue-panel")).toHaveAttribute(
    "data-placement",
    "corner",
    { timeout: PANEL_TIMEOUT_MS },
  );
});

Then("the upload sheet is fully visible above the tab bar", async ({ page }) => {
  const panel = await page.getByTestId("upload-queue-panel").boundingBox();
  const tabBar = await page.getByTestId("mobile-tab-bar").boundingBox();
  expect(panel).not.toBeNull();
  expect(tabBar).not.toBeNull();
  if (panel === null || tabBar === null) {
    throw new Error("The upload sheet or the tab bar is not laid out.");
  }
  expect(panel.y).toBeGreaterThanOrEqual(0);
  expect(panel.y + panel.height).toBeLessThanOrEqual(tabBar.y);
});

Then("the upload sheet is expanded", async ({ page }) => {
  await expect(page.getByTestId("upload-queue-panel-toggle")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

Then("the upload sheet is minimized", async ({ page }) => {
  await expect(page.getByTestId("upload-queue-panel-toggle")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

Then("focus returns to the upload sheet toggle", async ({ page }) => {
  await expect(page.getByTestId("upload-queue-panel-toggle")).toBeFocused();
});

Then("the clear finished action is not offered", async ({ page }) => {
  await expect(page.getByTestId("upload-queue-panel-clear")).toHaveCount(0);
});

Then("the file chooser is opened", async ({ page }) => {
  const chooser = fileChoosers.get(page);
  if (chooser === undefined) {
    throw new Error("No keyboard press on the Upload button was recorded.");
  }
  await chooser;
});

Then("the Files Upload button is enabled", async ({ page }) => {
  await expect(uploadButton(page)).toBeEnabled({ timeout: UPLOAD_TIMEOUT_MS });
});
