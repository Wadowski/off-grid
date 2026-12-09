// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { findVisibleLinkableFiles } from "../../linkable-files/find-visible-linkable-files.js";
import type { ResolvedLinkEnd } from "../../../types.js";

export const resolveFileEnds = async (
  tx: ModuleTransaction,
  entityIds: readonly string[],
): Promise<ResolvedLinkEnd[]> => {
  const files = await findVisibleLinkableFiles(tx, entityIds);
  return files.flatMap((file): ResolvedLinkEnd[] =>
    file.driveId === null
      ? []
      : [
          {
            entityType: "file",
            entityId: file.fileId,
            title: file.name,
            access: "write",
            listable: true,
            details: { isFolder: file.isFolder, driveId: file.driveId },
          },
        ],
  );
};
