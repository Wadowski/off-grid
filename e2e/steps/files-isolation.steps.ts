// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  findFolderAcrossDrives,
  listDrivesAs,
  personalDriveIdAs,
  waitForDrives,
} from "../support/factories/files.js";
import { eventually } from "../support/eventually.js";
import { bearer } from "../support/family-sessions.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { webBaseUrl } from "../support/stack.js";
import { worldFamilyNamed } from "../support/world-family-named.js";
import { worldSessionOf } from "../support/world-session-of.js";

const { Given, When, Then } = createBdd(test);

const FILES_PAGE_TIMEOUT_MS = 10_000;
const NOT_FOUND_SELECTOR = '[data-testid$="-not-found"]';

const driveSidebarOf = (page: Page) => page.getByTestId("drive-switcher");

const familyDriveIdOf = async (world: ScenarioWorld, familyName: string): Promise<string> => {
  const family = worldFamilyNamed(world, familyName);
  const drives = await waitForDrives(world.api, worldSessionOf(world, "Anna"), (listed) =>
    listed.some((drive) => drive.familyId === family.id),
  );
  return drives.find((drive) => drive.familyId === family.id)?.id ?? "";
};

const rememberedFileIdOf = (world: ScenarioWorld, name: string): string => {
  const fileId = world.files?.fileIds?.[name];
  if (fileId === undefined) {
    throw new Error(`The file ${name} was not set up in this scenario.`);
  }
  return fileId;
};

const goToFilesPath = async (page: Page, path: string): Promise<void> => {
  await page.goto(`${webBaseUrl()}${path}`);
};

const openFilesRoot = async (page: Page): Promise<void> => {
  await goToFilesPath(page, "/files");
  await expect(page.getByTestId("files-page")).toBeVisible({ timeout: FILES_PAGE_TIMEOUT_MS });
};

const openDrive = async (page: Page, driveId: string): Promise<void> => {
  await goToFilesPath(page, `/files/${driveId}`);
};

const familyDriveRowNamed = (page: Page, name: string) =>
  driveSidebarOf(page).getByRole("link", { name, exact: true });

When("I open the Files page in the browser", async ({ page }) => {
  await openFilesRoot(page);
});

When(/^I choose the drive "([^"]*)" in the sidebar$/, async ({ page }, name: string) => {
  await familyDriveRowNamed(page, name).click();
  await expect(familyDriveRowNamed(page, name)).toHaveAttribute("aria-current", "page", {
    timeout: FILES_PAGE_TIMEOUT_MS,
  });
});

When(
  /^I open the personal drive of "([^"]*)" at its address$/,
  async ({ page, world }, personName: string) => {
    const driveId = await personalDriveIdAs(world.api, worldSessionOf(world, personName));
    await openDrive(page, driveId);
  },
);

When(
  /^I open the family drive "([^"]*)" at its address$/,
  async ({ page, world }, familyName: string) => {
    await openDrive(page, await familyDriveIdOf(world, familyName));
  },
);

When(
  /^I open the trash of the family drive "([^"]*)" at its address$/,
  async ({ page, world }, familyName: string) => {
    const driveId = await familyDriveIdOf(world, familyName);
    await goToFilesPath(page, `/files/${driveId}/trash`);
  },
);

When(
  /^I open the file "([^"]*)" of the family drive "([^"]*)" at its address$/,
  async ({ page, world }, fileName: string, familyName: string) => {
    const driveId = await familyDriveIdOf(world, familyName);
    await goToFilesPath(page, `/files/${driveId}/file/${rememberedFileIdOf(world, fileName)}`);
  },
);

When(
  /^I open the folder "([^"]*)" of the family drive "([^"]*)" at its address$/,
  async ({ page, world }, folderName: string, familyName: string) => {
    const driveId = await familyDriveIdOf(world, familyName);
    const drives = await listDrivesAs(world.api, worldSessionOf(world, "Anna"));
    const folderId = await findFolderAcrossDrives(
      world.api,
      worldSessionOf(world, "Anna"),
      drives,
      folderName,
    );
    await goToFilesPath(page, `/files/${driveId}/folder/${folderId}`);
  },
);

Then("the page shows the not found view", async ({ page }) => {
  await expect(page.locator(NOT_FOUND_SELECTOR)).toBeVisible({ timeout: FILES_PAGE_TIMEOUT_MS });
});

Then(/^the folder list does not show "([^"]*)"$/, async ({ page }, name: string) => {
  await eventually(
    async () => {
      const entries = page.getByTestId("file-table-row").or(page.getByTestId("file-row"));
      expect(await entries.filter({ hasText: name }).count()).toBe(0);
    },
    { timeout: FILES_PAGE_TIMEOUT_MS, interval: 200 },
  );
});

Given(
  /^([A-Za-z]+) creates a family of their own named "([^"]*)"$/,
  async ({ world }, personName: string, familyName: string) => {
    const response = await world.api.post("/api/families", {
      headers: bearer(worldSessionOf(world, personName)),
      data: { name: familyName },
      failOnStatusCode: false,
    });
    expect(response.status(), `${personName} could not create ${familyName}`).toBe(201);
  },
);

Then(/^the trash does not list "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(page.getByRole("heading", { name: "Trash", exact: true })).toBeVisible({
    timeout: FILES_PAGE_TIMEOUT_MS,
  });
  await expect(page.getByText(name, { exact: true })).toHaveCount(0);
});

Then(/^the drive sidebar eventually lists the drives (.+)$/, async ({ page }, listing: string) => {
  const names = [...listing.matchAll(/"([^"]*)"/g)].map((match) => match[1] ?? "");
  await eventually(
    async () => {
      await openFilesRoot(page);
      const rows = driveSidebarOf(page).getByTestId("drive-switcher-row");
      await expect(rows).toHaveCount(names.length, { timeout: 5_000 });
      for (const [index, name] of names.entries()) {
        await expect(rows.nth(index).getByTestId("drive-switcher-row-name")).toHaveText(name);
      }
    },
    { timeout: 15_000, interval: 2_000 },
  );
});
