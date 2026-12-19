// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkKindAdapter } from "../../../types.js";
import { resolveListEnds } from "./resolve-list-ends.js";

export const listLinkKind: LinkKindAdapter = {
  type: "list",
  endGovernsLinks: true,
  resolveEnds: (tx, acting, entityIds) => resolveListEnds(tx, acting, entityIds),
};
