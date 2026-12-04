// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleTransaction } from "@offgrid/db";
import { isChainLive } from "../../domain/is-chain-live.js";
import { MAX_ANCESTOR_DEPTH } from "../../constants.js";
import type { VisibleLinkableFile } from "../../types.js";
import { loadLinkableFileChains } from "./load-linkable-file-chains.js";

export const findVisibleLinkableFiles = async (
  tx: ModuleTransaction,
  fileIds: readonly string[],
): Promise<VisibleLinkableFile[]> => {
  const chains = await loadLinkableFileChains(tx, fileIds);
  return [...new Set(fileIds)].flatMap((fileId): VisibleLinkableFile[] => {
    const row = chains.get(fileId);
    return row !== undefined && isChainLive(chains, fileId, MAX_ANCESTOR_DEPTH)
      ? [{ fileId, name: row.name, isFolder: row.isFolder, driveId: row.driveId }]
      : [];
  });
};
