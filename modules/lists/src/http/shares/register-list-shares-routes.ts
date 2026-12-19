// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import type { FastifyInstance } from "fastify";
import type { ListsRouteContext } from "../../types.js";
import { registerListListShares } from "./register-list-list-shares.js";
import { registerListSharedWithMe } from "./register-list-shared-with-me.js";
import { registerListShareTargets } from "./register-list-share-targets.js";
import { registerRemoveListShare } from "./register-remove-list-share.js";
import { registerShareList } from "./register-share-list.js";
import { registerUpdateListShare } from "./register-update-list-share.js";

export const registerListSharesRoutes = (
  api: FastifyInstance,
  context: ListsRouteContext,
): void => {
  registerListShareTargets(api, context);
  registerListSharedWithMe(api, context);
  registerShareList(api, context);
  registerListListShares(api, context);
  registerUpdateListShare(api, context);
  registerRemoveListShare(api, context);
};
