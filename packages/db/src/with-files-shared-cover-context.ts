// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SettingExecutor } from "./types.js";

export const withFilesSharedCoverContext = async (
  tx: SettingExecutor,
  fileId: string,
): Promise<void> => {
  await tx.$executeRawUnsafe(
    "SELECT set_config('app.files_shared_cover_file_id', $1, true)",
    fileId,
  );
};
