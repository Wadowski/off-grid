// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkKindAdapter } from "../../../types.js";
import { resolveFileEnds } from "./resolve-file-ends.js";

export const fileLinkKind: LinkKindAdapter = {
  type: "file",
  endGovernsLinks: false,
  resolveEnds: (tx, _acting, entityIds) => resolveFileEnds(tx, entityIds),
};
