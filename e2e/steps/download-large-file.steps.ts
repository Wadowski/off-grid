// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { expect } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import {
  findItemAcrossDrives,
  listDrivesAs,
  listItemsAs,
  personalDriveIdAs,
  postAs,
  uploadFileAs,
} from "../support/factories/files.js";
import type { Session } from "../support/factories/instance-admin.js";
import { largeFileBytes, LARGE_FILE_BYTES, sha256Of } from "../support/large-file-content.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { ownSessionOf } from "../support/own-session.js";
import { savedDownloadOf } from "../support/saved-downloads.js";

const { Given, When, Then } = createBdd(test);

const MIB = 1024 * 1024;

const sessionOf = async (world: ScenarioWorld, name: string): Promise<Session> => {
  if (name === "Anna" && world.people?.Anna === undefined && world.ownAccount !== undefined) {
    return ownSessionOf(world);
  }
  const person = world.people?.[name];
  if (person === undefined) {
    throw new Error(`${name} has not signed up`);
  }
  return person.session;
};

const fileIdNamed = async (world: ScenarioWorld, name: string): Promise<string> =>
  (await findItemAcrossDrives(world.api, await sessionOf(world, "Anna"), name)).id;

const familyFileIdNamed = async (
  world: ScenarioWorld,
  familyName: string,
  name: string,
): Promise<string> => {
  const family = world.families.find((created) => created.name === familyName);
  const session = await sessionOf(world, "Anna");
  const drives = await listDrivesAs(world.api, session);
  const drive = drives.find((listed) => listed.familyId === family?.id);
  const items = await listItemsAs(world.api, session, { kind: "drive", id: drive?.id ?? "" });
  const item = items.find((listed) => listed.name === name);
  if (item === undefined) {
    throw new Error(`The file ${name} is not in the family drive of ${familyName}`);
  }
  return item.id;
};

const issueLink = async (world: ScenarioWorld, person: string, fileId: string): Promise<void> => {
  const response = await postAs(
    world.api,
    await sessionOf(world, person),
    `/api/files/${fileId}/content-tickets`,
    {
      disposition: "attachment",
    },
  );
  const body = JSON.stringify(response.body ?? {});
  world.downloadLink = {
    status: response.status,
    body,
    path: `/api/file-content/${(response.body as { ticket?: string } | null)?.ticket ?? "missing"}`,
  };
};

const linkOf = (world: ScenarioWorld): { status: number; body: string; path: string } => {
  if (world.downloadLink === undefined) {
    throw new Error("No download link was requested");
  }
  return world.downloadLink;
};

const fetchWithoutSigningIn = async (world: ScenarioWorld, path: string): Promise<void> => {
  const response = await world.api.get(path, { failOnStatusCode: false });
  world.fetchedContent = {
    status: response.status(),
    headers: response.headers(),
    body: await response.body(),
  };
};

const fetchedOf = (world: ScenarioWorld) => {
  if (world.fetchedContent === undefined) {
    throw new Error("No content was fetched");
  }
  return world.fetchedContent;
};

Given(
  /^Anna has a 64 MiB file "([^"]*)" in her personal drive$/,
  async ({ world }, name: string) => {
    const session = await sessionOf(world, "Anna");
    const driveId = await personalDriveIdAs(world.api, session);
    const response = await uploadFileAs(world.api, session, driveId, {
      name,
      parentId: null,
      body: largeFileBytes(LARGE_FILE_BYTES),
      contentType: "application/octet-stream",
    });
    expect(response.status, `Anna has the large file ${name}`).toBe(201);
  },
);

Given(/^Anna has a folder "([^"]*)" in her personal drive$/, async ({ world }, name: string) => {
  const session = await sessionOf(world, "Anna");
  const driveId = await personalDriveIdAs(world.api, session);
  const response = await postAs(world.api, session, `/api/drives/${driveId}/folders`, { name });
  expect(response.status, `Anna has the folder ${name}`).toBe(201);
});

When(/^Anna gets a download link for "([^"]*)"$/, async ({ world }, name: string) => {
  await issueLink(world, "Anna", await fileIdNamed(world, name));
});

When(
  /^(Anna|Ben) gets a download link for "([^"]*)" from the family drive of "([^"]*)"$/,
  async ({ world }, person: string, name: string, familyName: string) => {
    await issueLink(world, person, await familyFileIdNamed(world, familyName, name));
  },
);

When(/^Anna gets a download link for the folder "([^"]*)"$/, async ({ world }, name: string) => {
  await issueLink(world, "Anna", await fileIdNamed(world, name));
});

When("Anna fetches the download link without signing in", async ({ world }) => {
  await fetchWithoutSigningIn(world, linkOf(world).path);
});

When("Anna fetches the download link without signing in again", async ({ world }) => {
  await fetchWithoutSigningIn(world, linkOf(world).path);
});

When("Anna fetches a link that was never issued", async ({ world }) => {
  await fetchWithoutSigningIn(world, `/api/file-content/${"a".repeat(43)}`);
});

Then(/^Anna gets all 64 MiB of "[^"]*" with the same checksum$/, ({ world }) => {
  const response = fetchedOf(world);
  expect(response.status, "the link answers the whole file").toBe(200);
  expect(response.body.length).toBe(LARGE_FILE_BYTES);
  expect(sha256Of(response.body)).toBe(sha256Of(largeFileBytes(LARGE_FILE_BYTES)));
});

Then("the link is reported as not found", ({ world }) => {
  const response = fetchedOf(world);
  expect(response.status).toBe(404);
  expect(JSON.parse(response.body.toString("utf8")).code).toBe("NOT_FOUND");
});

Then(/^Ben sees that the file is not found$/, ({ world }) => {
  const link = linkOf(world);
  expect(link.status).toBe(404);
  expect((JSON.parse(link.body) as { code?: string }).code).toBe("NOT_FOUND");
});

Then(/^Anna sees that the item is a folder$/, ({ world }) => {
  const link = linkOf(world);
  expect(link.status).toBe(400);
  expect((JSON.parse(link.body) as { code?: string }).code).toBe("IS_FOLDER");
});

Then(/^the browser saves "([^"]*)" with 64 MiB of content$/, async ({ page }, name: string) => {
  const download = savedDownloadOf(page);
  expect(download.suggestedFilename()).toBe(name);
  const path = await download.path();
  expect((await stat(path)).size).toBe(64 * MIB);
  const hash = createHash("sha256")
    .update(await readFile(path))
    .digest("hex");
  expect(hash).toBe(sha256Of(largeFileBytes(LARGE_FILE_BYTES)));
});
