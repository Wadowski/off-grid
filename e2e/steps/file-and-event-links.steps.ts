// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createBdd } from "playwright-bdd";
import { eventually } from "../support/eventually.js";
import { sessionOf, familyIdNamed } from "../support/factories/calendar-events.js";
import { postAs, uploadFileAs, waitForDrives } from "../support/factories/files.js";
import { expect, test, type ScenarioWorld } from "../support/fixtures.js";
import {
  attemptLink,
  endpointNamed,
  linkSettled,
  listLinks,
  ownEventOf,
  recordFile,
  recordResponse,
  titlesVisibleIn,
} from "../support/link-scenario.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

const FILE_CONTENT = "Contents of a linked file";

const familyDriveIdOf = async (world: ScenarioWorld, family: string): Promise<string> => {
  const session = await sessionOf(world, "Anna");
  const familyId = familyIdNamed(world, family);
  const drives = await waitForDrives(world.api, session, (listed) =>
    listed.some((candidate) => candidate.familyId === familyId),
  );
  const drive = drives.find((candidate) => candidate.familyId === familyId);
  if (drive === undefined) {
    throw new Error(`Anna has no drive for the family "${family}".`);
  }
  return drive.id;
};

const addToFamilyDrive = async (
  world: ScenarioWorld,
  name: string,
  family: string,
  parentId: string | null,
): Promise<string> => {
  const session = await sessionOf(world, "Anna");
  const driveId = await familyDriveIdOf(world, family);
  const response = await uploadFileAs(world.api, session, driveId, {
    name,
    parentId,
    body: FILE_CONTENT,
  });
  expect(response.status, `${name} could not be added to the family drive`).toBe(201);
  const id = (response.body as { id: string }).id;
  recordFile(world, name, id, family);
  return id;
};

const addFolderToFamilyDrive = async (
  world: ScenarioWorld,
  name: string,
  family: string,
): Promise<void> => {
  const session = await sessionOf(world, "Anna");
  const driveId = await familyDriveIdOf(world, family);
  const response = await postAs(world.api, session, `/api/drives/${driveId}/folders`, {
    parentId: null,
    name,
  });
  expect(response.status, `${name} could not be created`).toBe(201);
  recordFile(world, name, (response.body as { id: string }).id, family);
};

const moveToTrash = async (world: ScenarioWorld, name: string): Promise<void> => {
  const session = await sessionOf(world, "Anna");
  const endpoint = await endpointNamed(world, name);
  const response = await postAs(
    world.api,
    session,
    `/api/files/${endpoint.entityId}/trash`,
    undefined,
  );
  expect(response.status, `${name} could not be moved to the trash`).toBe(200);
};

const restoreFromTrash = async (world: ScenarioWorld, name: string): Promise<void> => {
  const session = await sessionOf(world, "Anna");
  const endpoint = await endpointNamed(world, name);
  const response = await postAs(
    world.api,
    session,
    `/api/files/${endpoint.entityId}/restore`,
    undefined,
  );
  expect(response.status, `${name} could not be restored from the trash`).toBe(200);
};

const eventuallyLists = async (
  world: ScenarioWorld,
  who: string,
  entityTitle: string,
  expected: string,
): Promise<void> => {
  await eventually(
    async () => {
      const titles = await titlesVisibleIn(world, who, entityTitle);
      expect(
        titles,
        `${who} does not see "${expected}" in the links of "${entityTitle}"`,
      ).toContain(expected);
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
};

const eventuallyHidden = async (
  world: ScenarioWorld,
  who: string,
  entityTitle: string,
  hidden: string,
): Promise<void> => {
  await eventually(
    async () => {
      const titles = await titlesVisibleIn(world, who, entityTitle);
      expect(
        titles ?? [],
        `${who} still sees "${hidden}" in the links of "${entityTitle}"`,
      ).not.toContain(hidden);
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
};

Given(
  /^Anna has a folder "([^"]*)" with a file "([^"]*)" in the family drive of "([^"]*)"$/,
  async ({ world }, folderName: string, fileName: string, family: string) => {
    await addFolderToFamilyDrive(world, folderName, family);
    const folderId = (await endpointNamed(world, folderName)).entityId;
    await addToFamilyDrive(world, fileName, family, folderId);
  },
);

Given(
  /^Cara has an event "([^"]*)" in a family calendar of her own$/,
  async ({ world }, title: string) => {
    await ownEventOf(world, "Cara", title);
  },
);

Given(
  /^Anna has linked the (?:file|folder) "([^"]*)" to the event "([^"]*)"$/,
  async ({ world }, itemName: string, eventTitle: string) => {
    await linkSettled(world, "Anna", itemName, eventTitle);
  },
);

Given(
  /^Anna has moved the (?:file|folder) "([^"]*)" to the trash$/,
  async ({ world }, name: string) => {
    await moveToTrash(world, name);
  },
);

When(/^Anna restores the folder "([^"]*)" from the trash$/, async ({ world }, name: string) => {
  await restoreFromTrash(world, name);
});

When(
  /^Anna links the folder "([^"]*)" to the event "([^"]*)"$/,
  async ({ world }, folderName: string, eventTitle: string) => {
    await linkSettled(world, "Anna", folderName, eventTitle);
  },
);

When(
  /^Cara tries to link the file "([^"]*)" to her event "([^"]*)"$/,
  async ({ world }, fileName: string, eventTitle: string) => {
    await attemptLink(world, "Cara", fileName, eventTitle);
  },
);

When(/^Ben opens the event "([^"]*)"$/, async ({ world }, eventTitle: string) => {
  const response = await eventually(
    async () => {
      const listed = await listLinks(world, "Ben", eventTitle);
      expect(listed.status(), `${eventTitle} is not visible to Ben yet`).toBe(200);
      return listed;
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
  await recordResponse(world, response);
});

Then(
  /^Anna sees the (?:file|folder) "([^"]*)" in the links of "([^"]*)"$/,
  async ({ world }, itemName: string, entityTitle: string) => {
    await eventuallyLists(world, "Anna", entityTitle, itemName);
  },
);

Then(
  /^Anna sees the event "([^"]*)" in the links of "([^"]*)"$/,
  async ({ world }, eventTitle: string, entityTitle: string) => {
    await eventuallyLists(world, "Anna", entityTitle, eventTitle);
  },
);

Then(
  /^Anna sees no file "([^"]*)" in the links of "([^"]*)"$/,
  async ({ world }, fileName: string, entityTitle: string) => {
    await eventuallyHidden(world, "Anna", entityTitle, fileName);
  },
);

Then(
  /^Ben sees the file "([^"]*)" in the links of "([^"]*)"$/,
  async ({ world }, fileName: string, entityTitle: string) => {
    await eventuallyLists(world, "Ben", entityTitle, fileName);
  },
);

Then(
  /^Ben sees no file "([^"]*)" in the links of "([^"]*)"$/,
  async ({ world }, fileName: string, entityTitle: string) => {
    await eventuallyHidden(world, "Ben", entityTitle, fileName);
  },
);

Then(/^Ben sees the event "([^"]*)"$/, ({ world }, eventTitle: string) => {
  expect(world.response?.status, `${eventTitle} is not visible to Ben`).toBe(200);
});

Then(/^Cara is told the file cannot be found$/, ({ world }) => {
  expect(world.response?.status).toBe(404);
});
