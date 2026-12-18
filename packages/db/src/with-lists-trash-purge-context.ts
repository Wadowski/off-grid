// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SettingExecutor } from "./types.js";

export const withListsTrashPurgeContext = async (tx: SettingExecutor): Promise<void> => {
  await tx.$executeRawUnsafe("SELECT set_config('app.lists_trash_purge', 'on', true)");
};
