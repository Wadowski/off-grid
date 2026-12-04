// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { waitForDrives } from "./factories/files.js";
import type { ScenarioWorld } from "./fixtures.js";
import { worldFamilyNamed } from "./world-family-named.js";
import { worldSessionOf } from "./world-session-of.js";

export const familyDriveIdOf = async (
  world: ScenarioWorld,
  familyName: string,
): Promise<string> => {
  const family = worldFamilyNamed(world, familyName);
  const drives = await waitForDrives(world.api, worldSessionOf(world, "Anna"), (listed) =>
    listed.some((drive) => drive.familyId === family.id),
  );
  const drive = drives.find((listed) => listed.familyId === family.id);
  if (drive === undefined) {
    throw new Error(`The family drive of ${familyName} is not listed.`);
  }
  return drive.id;
};
