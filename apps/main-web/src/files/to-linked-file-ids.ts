// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileLink } from "./types.js";

export const toLinkedFileIds = (links: readonly FileLink[]): ReadonlySet<string> =>
  new Set(links.flatMap((link) => (link.end?.type === "file" ? [link.end.id] : [])));
