// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableContainerRow, LinkableEntityRow } from "../types.js";
import { isChainLive } from "./is-chain-live.js";

export const isEndLive = (
  entity: LinkableEntityRow,
  containerRows: ReadonlyMap<string, LinkableContainerRow>,
  maxContainerDepth: number,
): boolean =>
  entity.deletedAt === null &&
  (entity.containerId === null ||
    isChainLive(containerRows, entity.containerId, maxContainerDepth - 1));
