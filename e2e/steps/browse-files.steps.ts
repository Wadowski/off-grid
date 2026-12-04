// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { createBdd } from "playwright-bdd";
import {
  fileDetailsAs,
  findFolderAcrossDrives,
  getAs,
  listDrivesAs,
  personalDriveIdAs,
  postAs,
  uploadFileAs,
  waitForDrives,
} from "../support/factories/files.js";
import type { FilesWorld } from "../support/factories/types.js";
import { expect, test, type ScenarioWorld } from "../support/fixtures.js";
import { worldFamilyNamed } from "../support/world-family-named.js";
import { worldSessionOf } from "../support/world-session-of.js";

const { Given, When, Then } = createBdd(test);

const namesIn = (listing: string): string[] =>
  [...listing.matchAll(/"([^"]*)"/g)].map((match) => match[1] ?? "");

const rememberEntry = (world: ScenarioWorld, name: string, id: string): void => {
  const files: FilesWorld = world.files ?? {
    drives: {},
    personalDriveIds: {},
    familyDriveIds: {},
  };
  world.files = { ...files, fileIds: { ...files.fileIds, [name]: id } };
};

const rememberedIdOf = (world: ScenarioWorld, name: string): string | undefined =>
  world.files?.fileIds?.[name];

const folderIdOf = async (world: ScenarioWorld, name: string): Promise<string> => {
  const remembered = rememberedIdOf(world, name);
  if (remembered !== undefined) {
    return remembered;
  }
  const drives = await listDrivesAs(world.api, worldSessionOf(world, "Anna"));
  return findFolderAcrossDrives(world.api, worldSessionOf(world, "Anna"), drives, name);
};

const familyDriveIdOf = async (world: ScenarioWorld, familyName: string): Promise<string> => {
  const family = worldFamilyNamed(world, familyName);
  const drives = await waitForDrives(world.api, worldSessionOf(world, "Anna"), (listed) =>
    listed.some((drive) => drive.familyId === family.id),
  );
  return drives.find((drive) => drive.familyId === family.id)?.id ?? "";
};

const createFolderIn = async (
  world: ScenarioWorld,
  driveId: string,
  parentId: string | null,
  name: string,
): Promise<string> => {
  const response = await postAs(
    world.api,
    worldSessionOf(world, "Anna"),
    `/api/drives/${driveId}/folders`,
    { parentId, name },
  );
  if (response.status !== 201) {
    throw new Error(`The folder ${name} could not be created (${response.status}).`);
  }
  const folderId = (response.body as { id: string }).id;
  rememberEntry(world, name, folderId);
  return folderId;
};

const uploadFileIn = async (
  world: ScenarioWorld,
  driveId: string,
  parentId: string | null,
  name: string,
): Promise<string> => {
  const response = await uploadFileAs(world.api, worldSessionOf(world, "Anna"), driveId, {
    name,
    parentId,
    body: `Contents of ${name}`,
  });
  if (response.status !== 201) {
    throw new Error(`The file ${name} could not be uploaded (${response.status}).`);
  }
  const fileId = (response.body as { id: string }).id;
  rememberEntry(world, name, fileId);
  return fileId;
};

const moveToTrash = async (world: ScenarioWorld, id: string, name: string): Promise<void> => {
  const response = await postAs(
    world.api,
    worldSessionOf(world, "Anna"),
    `/api/files/${id}/trash`,
    undefined,
  );
  if (response.status !== 200 && response.status !== 204) {
    throw new Error(`The entry ${name} could not be moved to the trash (${response.status}).`);
  }
};

const listedFolder = (world: ScenarioWorld) => {
  if (world.response === undefined) {
    throw new Error("No folder has been opened in this scenario.");
  }
  return world.response.body as {
    items: { name: string }[];
    breadcrumbs: { name: string }[];
    nextCursor: string | null;
  };
};

When("Anna lists her drives", async ({ world }) => {
  const family = world.families.at(-1);
  if (family === undefined) {
    throw new Error("No family has been created");
  }
  const drives = await waitForDrives(
    world.api,
    worldSessionOf(world, "Anna"),
    (listed) =>
      listed.some((drive) => drive.familyId === null) &&
      listed.some((drive) => drive.familyId === family.id),
  );
  world.files = {
    drives: { ...world.files?.drives, Anna: drives },
    personalDriveIds: world.files?.personalDriveIds ?? {},
    familyDriveIds: {
      ...world.files?.familyDriveIds,
      [family.name]: drives.find((drive) => drive.familyId === family.id)?.id ?? "",
    },
  };
});

Then("Anna sees her personal drive named {string}", async ({ world }, name: string) => {
  const drives = world.files?.drives.Anna ?? [];
  expect(drives.filter((drive) => drive.familyId === null).map((drive) => drive.name)).toEqual([
    name,
  ]);
});

Then("Anna sees the family drive named {string}", async ({ world }, name: string) => {
  const drives = world.files?.drives.Anna ?? [];
  expect(drives.filter((drive) => drive.familyId !== null).map((drive) => drive.name)).toContain(
    name,
  );
});

When(/^Ben opens the family drive of "([^"]*)"$/, async ({ world }, familyName: string) => {
  const driveId = await familyDriveIdOf(world, familyName);
  world.response = await getAs(
    world.api,
    worldSessionOf(world, "Ben"),
    `/api/drives/${driveId}/children`,
  );
});

When("Ben opens the personal drive of Anna", async ({ world }) => {
  const driveId = world.files?.personalDriveIds.Anna;
  if (!driveId) {
    throw new Error("Anna has no personal drive");
  }
  world.response = await getAs(
    world.api,
    worldSessionOf(world, "Ben"),
    `/api/drives/${driveId}/children`,
  );
});

Then(
  /^(Anna|Ben) is told the (drive|folder|file) was not found$/,
  async ({ world }, person: string, kind: string) => {
    expect(world.response?.status, `${person} is told the ${kind} was not found`).toBe(404);
  },
);

When("Anna opens a folder that does not exist", async ({ world }) => {
  world.response = await getAs(
    world.api,
    worldSessionOf(world, "Anna"),
    `/api/files/${randomUUID()}/children`,
  );
});

When("Anna opens a file that does not exist", async ({ world }) => {
  world.response = await getAs(
    world.api,
    worldSessionOf(world, "Anna"),
    `/api/files/${randomUUID()}`,
  );
});

Given(
  /^Anna has a folder "([^"]*)" with a folder "([^"]*)" and a file "([^"]*)"$/,
  async ({ world }, folderName: string, childName: string, fileName: string) => {
    const driveId = await personalDriveIdAs(world.api, worldSessionOf(world, "Anna"));
    const folderId = await createFolderIn(world, driveId, null, folderName);
    await createFolderIn(world, driveId, folderId, childName);
    await uploadFileIn(world, driveId, folderId, fileName);
  },
);

Given(
  /^Anna has a file "([^"]*)" in the folder "([^"]*)"$/,
  async ({ world }, fileName: string, folderName: string) => {
    const driveId = await personalDriveIdAs(world.api, worldSessionOf(world, "Anna"));
    const folderId = await createFolderIn(world, driveId, null, folderName);
    await uploadFileIn(world, driveId, folderId, fileName);
  },
);

Given(
  /^Anna has a folder "([^"]*)" with a trashed file "([^"]*)"$/,
  async ({ world }, folderName: string, fileName: string) => {
    const driveId = await personalDriveIdAs(world.api, worldSessionOf(world, "Anna"));
    const folderId = await createFolderIn(world, driveId, null, folderName);
    const fileId = await uploadFileIn(world, driveId, folderId, fileName);
    await moveToTrash(world, fileId, fileName);
  },
);

Given(
  /^Anna has a trashed folder "([^"]*)" in her personal drive$/,
  async ({ world }, name: string) => {
    const driveId = await personalDriveIdAs(world.api, worldSessionOf(world, "Anna"));
    const folderId = await createFolderIn(world, driveId, null, name);
    await moveToTrash(world, folderId, name);
  },
);

Given(
  /^Anna has a folder "([^"]*)" holding (\d+) files$/,
  async ({ world }, name: string, count: string) => {
    const driveId = await personalDriveIdAs(world.api, worldSessionOf(world, "Anna"));
    const folderId = await createFolderIn(world, driveId, null, name);
    for (let index = 1; index <= Number(count); index += 1) {
      await uploadFileIn(world, driveId, folderId, `Photo ${index}.jpg`);
    }
  },
);

When(/^(Anna|Ben) opens the folder "([^"]*)"$/, async ({ world }, actor: string, name: string) => {
  const folderId = await folderIdOf(world, name);
  world.response = await getAs(
    world.api,
    worldSessionOf(world, actor),
    `/api/files/${folderId}/children`,
  );
});

When(/^(Anna|Ben) opens the file "([^"]*)"$/, async ({ world }, actor: string, name: string) => {
  const fileId = rememberedIdOf(world, name);
  if (fileId === undefined) {
    throw new Error(`The file ${name} was not set up in this scenario.`);
  }
  world.response = await fileDetailsAs(world.api, worldSessionOf(world, actor), fileId);
});

Then(/^Anna sees the entries (.+) in that order$/, async ({ world }, listing: string) => {
  expect(listedFolder(world).items.map((item) => item.name)).toEqual(namesIn(listing));
});

Then(/^the breadcrumbs of the folder are (.+)$/, async ({ world }, listing: string) => {
  expect(listedFolder(world).breadcrumbs.map((crumb) => crumb.name)).toEqual(namesIn(listing));
});

Then(
  /^Anna sees the file "([^"]*)" with the breadcrumbs (.+)$/,
  async ({ world }, name: string, listing: string) => {
    const details = world.response?.body as {
      file: { name: string };
      breadcrumbs: { name: string }[];
    };
    expect(details.file.name).toBe(name);
    expect(details.breadcrumbs.map((crumb) => crumb.name)).toEqual(namesIn(listing));
  },
);

Then(/^Anna does not see "([^"]*)"$/, async ({ world }, name: string) => {
  expect(listedFolder(world).items.map((item) => item.name)).not.toContain(name);
});

Then(
  /^Anna sees (\d+) entries with a way to get the next page$/,
  async ({ world }, count: string) => {
    const listing = listedFolder(world);
    expect(listing.items).toHaveLength(Number(count));
    expect(listing.nextCursor).not.toBeNull();
  },
);
