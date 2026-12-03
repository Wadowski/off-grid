// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { listItemsAs, personalDriveIdAs } from "../support/factories/files.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { webBaseUrl } from "../support/stack.js";
import { captureScreen, screenOptionsFor } from "../support/screenshots.js";

const { Given, When, Then } = createBdd(test);

const FEATURE = "Loading skeletons on the Files screens";
const SCREEN_TAG = "@screen:";

const FOLDER_CONTENTS_ROUTE = /\/api\/(drives\/[^/]+|files\/[^/]+)\/children(\?.*)?$/;
const FOLDER_DETAILS_ROUTE = /\/api\/files\/[^/?]+$/;
const DRIVE_LIST_ROUTE = /\/api\/drives$/;
const TRASH_ROUTE = /\/api\/drives\/[^/]+\/trash(\?.*)?$/;
const CONTENT_TICKET_ROUTE = /\/api\/files\/[^/]+\/content-tickets$/;
const FILE_VERSIONS_ROUTE = /\/api\/files\/[^/]+\/versions(\?.*)?$/;
const FAMILY_MEMBERS_ROUTE = /\/api\/families\/[^/]+\/members(\?.*)?$/;

const PHONE_VIEWPORT = { width: 375, height: 812 };
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };

const releasesOf = new WeakMap<Page, Map<string, () => void>>();
const heightsOf = new WeakMap<Page, number>();

const registryOf = (page: Page): Map<string, () => void> => {
  const existing = releasesOf.get(page);
  if (existing !== undefined) {
    return existing;
  }
  const created = new Map<string, () => void>();
  releasesOf.set(page, created);
  return created;
};

const holdUntilReleased = async (
  page: Page,
  key: string,
  pattern: RegExp,
  method: string,
): Promise<void> => {
  const released = new Promise<void>((resolve) => {
    registryOf(page).set(key, resolve);
  });
  await page.route(pattern, async (route) => {
    if (route.request().method() !== method) {
      await route.continue();
      return;
    }
    await released;
    await route.continue();
  });
};

const releaseEveryHold = (page: Page): void => {
  for (const release of registryOf(page).values()) {
    release();
  }
};

const captureTaggedScreen = async (page: Page, tags: readonly string[]): Promise<void> => {
  const screenTag = tags.find((tag) => tag.startsWith(SCREEN_TAG));
  if (screenTag === undefined) {
    return;
  }
  await captureScreen(
    page,
    screenTag.slice(SCREEN_TAG.length),
    FEATURE,
    undefined,
    screenOptionsFor(tags),
  );
};

Given("the folder contents load slowly", async ({ page }) => {
  await holdUntilReleased(page, "folder-contents", FOLDER_CONTENTS_ROUTE, "GET");
});

Given("the folder details load slowly", async ({ page }) => {
  await holdUntilReleased(page, "folder-details", FOLDER_DETAILS_ROUTE, "GET");
});

Given("the drive list loads slowly", async ({ page }) => {
  await holdUntilReleased(page, "drive-list", DRIVE_LIST_ROUTE, "GET");
});

Given("the trash loads slowly", async ({ page }) => {
  await holdUntilReleased(page, "trash", TRASH_ROUTE, "GET");
});

Given("the file content loads slowly", async ({ page }) => {
  await holdUntilReleased(page, "content-ticket", CONTENT_TICKET_ROUTE, "POST");
});

Given("the file versions load slowly", async ({ page }) => {
  await holdUntilReleased(page, "file-versions", FILE_VERSIONS_ROUTE, "GET");
});

Given("the family members load slowly", async ({ page }) => {
  await holdUntilReleased(page, "family-members", FAMILY_MEMBERS_ROUTE, "GET");
});

When("the Files requests finish loading", async ({ page }) => {
  releaseEveryHold(page);
});

When("I record the height of the folder area", async ({ page }) => {
  const skeleton = page.getByTestId("files-folder-loading");
  await expect(skeleton).toBeVisible();
  await expect.poll(() => skeleton.boundingBox()).not.toBeNull();
  const box = await skeleton.boundingBox();
  heightsOf.set(page, box?.height ?? 0);
});

Then("the Files screen shows a folder loading skeleton", async ({ page, $tags }) => {
  const skeleton = page.getByTestId("files-folder-loading");
  await expect(skeleton).toBeVisible();
  await expect(skeleton).toHaveAttribute("aria-busy", "true");
  await captureTaggedScreen(page, $tags);
});

Then("the folder area keeps the recorded height", async ({ page }) => {
  const contents = page.getByTestId("files-folder-contents");
  await expect(contents).toBeVisible();
  const box = await contents.boundingBox();
  expect(box, "the folder entries must be laid out once they arrive").not.toBeNull();
  expect(Math.abs((box?.height ?? 0) - (heightsOf.get(page) ?? 0))).toBeLessThanOrEqual(2);
});

Then("the breadcrumb path shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("files-breadcrumbs-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the Upload button of the Files page is visible", async ({ page }) => {
  await expect(page.getByTestId("files-upload-button")).toBeVisible();
});

Then("the drive switcher shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("drive-switcher-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then(/^the drive switcher lists "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(page.getByTestId("drive-switcher").getByRole("link", { name })).toBeVisible();
});

Then("the drives page shows a loading skeleton", async ({ page, $tags }) => {
  await expect(
    page.getByTestId("files-drives-page").getByTestId("drive-switcher-skeleton"),
  ).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then(/^the drives page lists "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(page.getByTestId("files-drives-page").getByRole("link", { name })).toBeVisible();
});

Then("the trash shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("trash-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the preview dialog shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("file-preview-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the Close preview control is usable", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Close preview", exact: true })).toBeEnabled();
});

Then("the move dialog shows a folder loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("move-folders-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

const personalFileIdOf = async (
  world: ScenarioWorld,
  name: string,
): Promise<{ driveId: string; fileId: string }> => {
  const session = await ownSessionOf(world);
  const driveId = await personalDriveIdAs(world.api, session);
  const items = await listItemsAs(world.api, session, { kind: "drive", id: driveId });
  const item = items.find((listed) => listed.name === name);
  if (item === undefined) {
    throw new Error(`The file ${name} is not in the personal drive.`);
  }
  return { driveId, fileId: item.id };
};

const familyFileIdOf = async (
  world: ScenarioWorld,
  familyName: string,
  name: string,
): Promise<{ driveId: string; fileId: string }> => {
  const session = await ownSessionOf(world);
  const driveId = world.files?.familyDriveIds[familyName];
  if (driveId === undefined) {
    throw new Error(`The family drive of ${familyName} was not created.`);
  }
  const items = await listItemsAs(world.api, session, { kind: "drive", id: driveId });
  const item = items.find((listed) => listed.name === name);
  if (item === undefined) {
    throw new Error(`The file ${name} is not in the family drive of ${familyName}.`);
  }
  return { driveId, fileId: item.id };
};

const openFileDetailsPage = async (
  page: Page,
  viewport: { width: number; height: number },
  driveId: string,
  fileId: string,
): Promise<void> => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/files/${driveId}/file/${fileId}`);
  await expect(page.getByTestId("file-details-page")).toBeVisible();
};

When(
  /^Anna opens the details page of "([^"]*)" on a phone$/,
  async ({ page, world }, name: string) => {
    const { driveId, fileId } = await personalFileIdOf(world, name);
    await openFileDetailsPage(page, PHONE_VIEWPORT, driveId, fileId);
  },
);

When(
  /^Anna opens the details page of "([^"]*)" on a desktop screen$/,
  async ({ page, world }, name: string) => {
    const { driveId, fileId } = await personalFileIdOf(world, name);
    await openFileDetailsPage(page, DESKTOP_VIEWPORT, driveId, fileId);
  },
);

When(
  /^Anna opens the details page of "([^"]*)" in the family drive of "([^"]*)" on a phone$/,
  async ({ page, world }, name: string, familyName: string) => {
    const { driveId, fileId } = await familyFileIdOf(world, familyName, name);
    await openFileDetailsPage(page, PHONE_VIEWPORT, driveId, fileId);
  },
);

Then("the file details page shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("file-details-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the file details panel shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("file-details-panel-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the versions section shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("file-versions-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the versions section lists the versions", async ({ page }) => {
  await expect(page.getByTestId("file-versions-list")).toBeVisible();
});

Then("the activity list shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("file-activity-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the activity list shows the entries", async ({ page }) => {
  await expect(page.getByTestId("file-activity-list")).toBeVisible();
});

Then("the access list shows a loading skeleton", async ({ page, $tags }) => {
  await expect(page.getByTestId("file-access-skeleton")).toBeVisible();
  await captureTaggedScreen(page, $tags);
});

Then("the access list shows the people who can see the file", async ({ page }) => {
  await expect(
    page.getByTestId("file-access-list").getByTestId("file-access-row").first(),
  ).toBeVisible();
});
