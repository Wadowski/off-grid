// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import type { LinkableEnd, LinkEndpoint } from "../../types.js";
import { findVisibleLinkableFiles } from "../linkable-files/find-visible-linkable-files.js";

export const findVisibleFileTitles = async (
  tx: ModuleTransaction,
  endpoints: readonly LinkEndpoint[],
): Promise<LinkableEnd[]> => {
  const fileIds = endpoints
    .filter((endpoint) => endpoint.entityType === "file")
    .map((endpoint) => endpoint.entityId);
  const files = await findVisibleLinkableFiles(tx, fileIds);
  return files.flatMap((file): LinkableEnd[] =>
    file.driveId === null
      ? []
      : [
          {
            entityType: "file",
            entityId: file.fileId,
            title: file.name,
            isFolder: file.isFolder,
            driveId: file.driveId,
          },
        ],
  );
};
