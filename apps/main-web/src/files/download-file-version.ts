// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { getContentTicketUrl } from "./files-api.js";
import { startNativeDownload } from "../downloads/start-native-download.js";
import type { FileEntry, FileVersion } from "./types.js";

export const downloadFileVersion = async (
  fileId: FileEntry["id"],
  versionId: FileVersion["id"],
  fileName: string,
): Promise<void> => {
  startNativeDownload(
    await getContentTicketUrl(fileId, { disposition: "attachment", versionId }),
    fileName,
  );
};
