// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkKindAdapter } from "../../../types.js";
import { resolveNoteEnds } from "./resolve-note-ends.js";

export const noteLinkKind: LinkKindAdapter = {
  type: "note",
  endGovernsLinks: true,
  resolveEnds: (tx, acting, entityIds) => resolveNoteEnds(tx, acting, entityIds),
};
