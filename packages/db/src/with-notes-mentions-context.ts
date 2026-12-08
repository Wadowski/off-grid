// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SettingExecutor } from "./types.js";

export const withNotesMentionsContext = async (tx: SettingExecutor): Promise<void> => {
  await tx.$executeRawUnsafe("SELECT set_config('app.notes_mentions', 'on', true)");
};
