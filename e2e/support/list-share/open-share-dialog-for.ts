// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import { ensureSignedIn } from "../ensure-signed-in.js";
import type { ScenarioWorld } from "../fixtures.js";
import { openListDetail } from "../list-pages/open-list-detail.js";
import { openShareDialog } from "./open-share-dialog.js";

export const openShareDialogFor = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  viewport?: { width: number; height: number },
): Promise<void> => {
  await ensureSignedIn(page, world);
  await openListDetail(page, world, title, viewport);
  await openShareDialog(page);
};
